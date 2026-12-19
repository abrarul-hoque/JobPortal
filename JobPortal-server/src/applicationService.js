function parseApplicationDeadline(value) {
  const parsed = value instanceof Date ? new Date(value) : new Date(value);
  if (!Number.isNaN(parsed.getTime())) {
    parsed.setHours(23, 59, 59, 999);
    return parsed;
  }

  if (typeof value !== "string") return null;
  const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;

  const first = Number(match[1]);
  const second = Number(match[2]);
  const year = Number(match[3]);
  let month;
  let day;
  if (first > 12) {
    day = first;
    month = second;
  } else if (second > 12) {
    month = first;
    day = second;
  } else {
    day = first;
    month = second;
  }

  const deadline = new Date(year, month - 1, day, 23, 59, 59, 999);
  if (deadline.getFullYear() !== year || deadline.getMonth() !== month - 1 || deadline.getDate() !== day) {
    return null;
  }
  return deadline;
}

function validateApplicationInput({ jobId, resumeLink, user, ObjectId }) {
  if (!user || !user.uid || !user.email) {
    return { status: 401, message: "Authentication required" };
  }
  if (typeof jobId !== "string" || !ObjectId.isValid(jobId)) {
    return { status: 400, message: "A valid job id is required" };
  }
  if (typeof resumeLink !== "string" || !resumeLink.trim()) {
    return { status: 400, message: "Resume or portfolio link is required" };
  }
  if (resumeLink.length > 2048) {
    return { status: 400, message: "Resume or portfolio link must not exceed 2048 characters" };
  }

  let url;
  try {
    url = new URL(resumeLink);
  } catch (error) {
    return { status: 400, message: "Resume or portfolio link must be a valid URL" };
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    return { status: 400, message: "Resume or portfolio link must use HTTP or HTTPS" };
  }

  return null;
}

function applicationOwnerQuery(user) {
  if (!user || !user.uid || !user.email) {
    throw new Error("Verified user identity is required");
  }
  return {
    $or: [
      { seekerUid: user.uid },
      { appliedUser: user.email },
    ],
  };
}

async function submitApplication({
  jobId,
  resumeLink,
  user,
  ObjectId,
  jobsCollection,
  applicationsCollection,
  client,
  now = new Date(),
}) {
  const validationError = validateApplicationInput({ jobId, resumeLink, user, ObjectId });
  if (validationError) {
    return { status: validationError.status, body: { message: validationError.message } };
  }

  const jobObjectId = new ObjectId(jobId);
  const session = client.startSession();

  try {
    let response;
    await session.withTransaction(async () => {
      const job = await jobsCollection.findOne(
        { _id: jobObjectId },
        { session }
      );
      if (!job) {
        response = { status: 404, body: { message: "Job not found" } };
        throw Object.assign(new Error("Application rejected"), { applicationResponse: response });
      }

      if (job.ownerUid === user.uid || job.userEmail === user.email || job.ownerEmail === user.email) {
        response = { status: 403, body: { message: "you cannot apply to your own job" } };
        throw Object.assign(new Error("Application rejected"), { applicationResponse: response });
      }

      const deadline = parseApplicationDeadline(job.application_deadline);
      if (!deadline) {
        response = { status: 400, body: { message: "Job has an invalid application deadline" } };
        throw Object.assign(new Error("Application rejected"), { applicationResponse: response });
      }
      if (deadline < now) {
        response = { status: 422, body: { message: "Application deadline is expired" } };
        throw Object.assign(new Error("Application rejected"), { applicationResponse: response });
      }

      const existing = await applicationsCollection.findOne({
        jobId,
        $or: [
          { seekerUid: user.uid },
          { appliedUser: user.email },
        ],
      }, { session });
      if (existing) {
        response = { status: 409, body: { message: "You have already applied to this job" } };
        throw Object.assign(new Error("Application rejected"), { applicationResponse: response });
      }

      const application = {
        jobId,
        job_title: job.job_title,
        job_category: job.job_category,
        salary_range: job.salary_range,
        appliedUser: user.email,
        seekerUid: user.uid,
        applicantName: user.name || user.email.split("@")[0],
        applicantEmail: user.email,
        resumeLink: resumeLink.trim(),
        appliedAt: now,
      };

      const inserted = await applicationsCollection.insertOne(application, { session });
      const updatedJob = await jobsCollection.updateOne(
        { _id: jobObjectId },
        [{
          $set: {
            applicants_number: {
              $add: [
                {
                  $convert: {
                    input: { $ifNull: ["$applicants_number", 0] },
                    to: "int",
                    onError: 0,
                    onNull: 0,
                  },
                },
                1,
              ],
            },
          },
        }],
        { session }
      );

      if (updatedJob.matchedCount !== 1) {
        throw new Error("Job applicant count could not be updated");
      }

      response = {
        status: 201,
        body: {
          success: true,
          applicationId: inserted.insertedId,
          applicantCount: (Number.parseInt(job.applicants_number, 10) || 0) + 1,
        },
      };
    });

    return response;
  } catch (error) {
    if (error.applicationResponse) return error.applicationResponse;
    if (error.code === 11000) {
      return { status: 409, body: { message: "You have already applied to this job" } };
    }
    throw error;
  } finally {
    await session.endSession();
  }
}

async function listJobApplicants({
  jobId,
  user,
  ObjectId,
  jobsCollection,
  applicationsCollection,
}) {
  if (!user || !user.uid) {
    return { status: 401, body: { message: "Authentication required" } };
  }
  if (typeof jobId !== "string" || !ObjectId.isValid(jobId)) {
    return { status: 400, body: { message: "A valid job id is required" } };
  }

  const job = await jobsCollection.findOne({ _id: new ObjectId(jobId) });
  if (!job) {
    return { status: 404, body: { message: "Job not found" } };
  }

  const ownsJob = job.ownerUid === user.uid
    || Boolean(user.email && (job.ownerEmail === user.email || job.userEmail === user.email));
  if (!ownsJob) {
    return { status: 403, body: { message: "Job not found or ownership forbidden" } };
  }

  const applications = await applicationsCollection.find(
    { jobId },
    {
      projection: {
        applicantName: 1,
        applicantEmail: 1,
        appliedUser: 1,
        resumeLink: 1,
        resumeUrl: 1,
        appliedAt: 1,
      },
    }
  ).sort({ appliedAt: -1 }).toArray();

  return {
    status: 200,
    body: {
      job: { _id: job._id, job_title: job.job_title },
      applicants: applications.map((application) => ({
        _id: application._id,
        applicantName: application.applicantName
          || (application.appliedUser && application.appliedUser.split("@")[0]),
        applicantEmail: application.applicantEmail || application.appliedUser,
        resumeLink: application.resumeLink || application.resumeUrl,
        appliedAt: application.appliedAt,
      })),
    },
  };
}

module.exports = {
  applicationOwnerQuery,
  listJobApplicants,
  parseApplicationDeadline,
  submitApplication,
  validateApplicationInput,
};
