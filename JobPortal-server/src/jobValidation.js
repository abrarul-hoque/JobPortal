const validJobCategories = ["On Site", "Remote", "Hybrid", "Part-Time"];

function validateJobPayload(job, requireAllFields = true) {
  if (!job || typeof job !== "object" || Array.isArray(job)) {
    return "Job payload must be an object";
  }

  const requiredFields = [
    "job_banner",
    "job_title",
    "job_category",
    "salary_range",
    "job_description",
    "job_responsibilities",
    "why_work_with_us",
    "posting_date",
    "application_deadline",
  ];

  if (requireAllFields) {
    for (const field of requiredFields) {
      if (typeof job[field] !== "string" || !job[field].trim()) {
        return `${field} is required`;
      }
    }
  }

  if (job.job_category && !validJobCategories.includes(job.job_category)) {
    return "Invalid job category";
  }
  if (job.job_title && job.job_title.trim().length < 3) {
    return "Job title must contain at least 3 characters";
  }
  if (job.job_description && job.job_description.trim().length < 20) {
    return "Job description must contain at least 20 characters";
  }
  if (job.job_banner) {
    try {
      const bannerUrl = new URL(job.job_banner);
      if (!["http:", "https:"].includes(bannerUrl.protocol)) {
        return "Job banner must use HTTP or HTTPS";
      }
    } catch (error) {
      return "Job banner must be a valid URL";
    }
  }
  if (job.posting_date && job.application_deadline) {
    const postingDate = new Date(job.posting_date);
    const deadline = new Date(job.application_deadline);
    if (Number.isNaN(postingDate.getTime()) || Number.isNaN(deadline.getTime())) {
      return "Posting date and application deadline must be valid dates";
    }
    if (deadline < postingDate) {
      return "Application deadline cannot be before the posting date";
    }
  }
  return null;
}

module.exports = {
  validJobCategories,
  validateJobPayload,
};
