const express = require('express');
const cors = require('cors');
const app = express();
const cookieParser = require('cookie-parser');

require("dotenv").config();
const port = process.env.PORT || 5000;
console.log(port)
const initializeFirebaseAdmin = require("./src/firebaseAdmin");
const {
    createFirebaseAuthMiddleware,
} = require("./src/middleware/firebaseAuth");
const {
    validJobCategories,
    validateJobPayload,
} = require("./src/jobValidation");
const {
    applicationOwnerQuery,
    listJobApplicants,
    submitApplication,
} = require("./src/applicationService");

const admin = initializeFirebaseAdmin();
const verifyFirebaseToken = createFirebaseAuthMiddleware(admin);

const {
    normalizeJobDate,
    parseJobDate,
} = require("./src/utils/dateUtils");

//Middleware
app.use(cors(
    {
        origin: [
            'http://localhost:5173',
            'http://localhost:5174',
            'http://localhost:5000',
            'https://job-portal-abrar.netlify.app'

        ],
        credentials: true
    }
));
app.use(express.json());
app.use(cookieParser());


const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
};
//localhost:5000 and localhost:5173 are treated as same site.  so sameSite value must be strict in development server.  in production sameSite will be none
// in development server secure will false .  in production secure will be true


//Custom Middlware 
const logger = (req, res, next) => {
    next();
}

app.get("/health", (req, res) => {
    res.send({ status: "ok" });
});

app.get('/', (req, res) => {
    res.send("JobPortal Server is Running");
})



//Mongo Reletaed API Started
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = process.env.DB_URI ||
    `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.1qcsvas.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();
        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });

        // MongoDB connection initialized successfully.

        //Collection name from MongoDB
        const jobsCollection = client.db('jobPortalDB').collection('jobs')
        const appliedJobsCollection = client.db('jobPortalDB').collection('appliedJobs')
        const indexesReady = (async () => {
            await appliedJobsCollection.createIndex(
                { jobId: 1, seekerUid: 1 },
                {
                    unique: true,
                    partialFilterExpression: {
                        seekerUid: { $type: "string" },
                        jobId: { $type: "string" },
                    },
                }
            );
            await appliedJobsCollection.createIndex(
                { jobId: 1, appliedUser: 1 },
                {
                    unique: true,
                    partialFilterExpression: {
                        appliedUser: { $type: "string" },
                        jobId: { $type: "string" },
                    },
                }
            );
        })();

        // Legacy compatibility endpoints
        app.post("/jwt", logger, (req, res) => {
            res.status(410).send({
                message: "Legacy JWT endpoint is disabled. Use Firebase ID tokens.",
            });
        });

        app.post("/logout", (req, res) => {
            res.clearCookie("token", { ...cookieOptions, maxAge: 0 })
                .send({ success: true });
        });

        app.use(async (req, res, next) => {
            try {
                await indexesReady;
                next();
            } catch (error) {
                return res.status(503).send({ message: "Database unavailable" });
            }
        });

        //Jobs Api
        app.get('/jobs', logger, async (req, res) => {
            const cursor = jobsCollection.find();
            const result = await cursor.toArray();
            res.send(result)
        })

        //find job by id
        app.get('/job/:id', logger, async (req, res) => {
            const id = req.params.id;
            if (!ObjectId.isValid(id)) {
                return res.status(400).send({ message: "Invalid job id" });
            }
            const query = { _id: new ObjectId(id) };
            const result = await jobsCollection.findOne(query);
            if (!result) {
                return res.status(404).send({ message: "Job not found" });
            }
            res.send(result);
        })

        //Post a job
        // app.post('/jobs', logger, verifyFirebaseToken, async (req, res) => {
        //     const newJob = req.body;
        //     const validationError = validateJobPayload(newJob);
        //     if (validationError) {
        //         return res.status(400).send({ message: validationError });
        //     }
        //     delete newJob.userEmail;
        //     delete newJob.userName;
        //     delete newJob.ownerUid;
        //     delete newJob.ownerEmail;
        //     delete newJob.applicants_number;
        //     newJob.ownerUid = req.user.uid;
        //     newJob.ownerEmail = req.user.email;
        //     newJob.ownerName = req.user.name || req.user.email;
        //     newJob.applicants_number = 0;

        //     const result = await jobsCollection.insertOne(newJob);
        //     res.status(201).send(result);
        // })

        app.post('/jobs', logger, verifyFirebaseToken, async (req, res) => {
            const newJob = { ...req.body };

            // Normalize dates before validation and database insertion.
            const postingDate = normalizeJobDate(newJob.posting_date);
            const applicationDeadline = normalizeJobDate(
                newJob.application_deadline
            );

            if (!postingDate || !applicationDeadline) {
                return res.status(400).send({
                    message: "Invalid posting date or application deadline. Use YYYY-MM-DD or DD/MM/YYYY."
                });
            }

            if (applicationDeadline < postingDate) {
                return res.status(400).send({
                    message: "Application deadline cannot be before the posting date"
                });
            }

            newJob.posting_date = postingDate;
            newJob.application_deadline = applicationDeadline;

            const validationError = validateJobPayload(newJob);

            if (validationError) {
                return res.status(400).send({
                    message: validationError
                });
            }

            delete newJob.userEmail;
            delete newJob.userName;
            delete newJob.ownerUid;
            delete newJob.ownerEmail;
            delete newJob.applicants_number;

            newJob.ownerUid = req.user.uid;
            newJob.ownerEmail = req.user.email;
            newJob.ownerName = req.user.name || req.user.email;
            newJob.applicants_number = 0;

            const result = await jobsCollection.insertOne(newJob);

            res.status(201).send(result);
        });


        app.get('/jobs/mine', logger, verifyFirebaseToken, async (req, res) => {
            const query = {
                $or: [
                    { ownerUid: req.user.uid },
                    { userEmail: req.user.email },
                ],
            };
            const result = await jobsCollection.find(query).toArray();
            res.send(result);
        })


        //Update job
        // app.put('/job/:id', verifyFirebaseToken, async (req, res) => {
        //     const id = req.params.id;
        //     if (!ObjectId.isValid(id)) {
        //         return res.status(400).send({ message: "Invalid job id" });
        //     }
        //     const filter = {
        //         _id: new ObjectId(id),
        //         $or: [
        //             { ownerUid: req.user.uid },
        //             { userEmail: req.user.email },
        //         ],
        //     };
        //     const existingJob = await jobsCollection.findOne(filter);
        //     if (!existingJob) {
        //         return res.status(403).send({ message: "Job not found or ownership forbidden" });
        //     }

        //     const updatedJob = req.body;
        //     const validationError = validateJobPayload(updatedJob);
        //     if (validationError) {
        //         return res.status(400).send({ message: validationError });
        //     }
        //     delete updatedJob.ownerUid;
        //     delete updatedJob.ownerEmail;
        //     delete updatedJob.userEmail;
        //     delete updatedJob.userName;
        //     delete updatedJob.applicants_number;

        //     const job = {
        //         $set: {
        //             job_banner: updatedJob.job_banner,
        //             job_title: updatedJob.job_title,
        //             job_category: updatedJob.job_category,
        //             job_description: updatedJob.job_description,
        //             job_responsibilities: updatedJob.job_responsibilities,
        //             why_work_with_us: updatedJob.why_work_with_us,
        //             application_deadline: updatedJob.application_deadline,
        //             posting_date: updatedJob.posting_date,
        //             salary_range: updatedJob.salary_range
        //         }
        //     }
        //     const result = await jobsCollection.updateOne(
        //         { _id: new ObjectId(id) },
        //         job
        //     );
        //     res.send(result);
        // })

        app.put('/job/:id', verifyFirebaseToken, async (req, res) => {
            const id = req.params.id;

            if (!ObjectId.isValid(id)) {
                return res.status(400).send({
                    message: "Invalid job id"
                });
            }

            const filter = {
                _id: new ObjectId(id),
                $or: [
                    { ownerUid: req.user.uid },
                    { userEmail: req.user.email },
                ],
            };

            const existingJob = await jobsCollection.findOne(filter);

            if (!existingJob) {
                return res.status(403).send({
                    message: "Job not found or ownership forbidden"
                });
            }

            const updatedJob = { ...req.body };

            const postingDate = normalizeJobDate(updatedJob.posting_date);
            const applicationDeadline = normalizeJobDate(
                updatedJob.application_deadline
            );

            if (!postingDate || !applicationDeadline) {
                return res.status(400).send({
                    message: "Invalid posting date or application deadline"
                });
            }

            if (applicationDeadline < postingDate) {
                return res.status(400).send({
                    message: "Application deadline cannot be before the posting date"
                });
            }

            updatedJob.posting_date = postingDate;
            updatedJob.application_deadline = applicationDeadline;

            const validationError = validateJobPayload(updatedJob);

            if (validationError) {
                return res.status(400).send({
                    message: validationError
                });
            }

            const job = {
                $set: {
                    job_banner: updatedJob.job_banner,
                    job_title: updatedJob.job_title,
                    job_category: updatedJob.job_category,
                    job_description: updatedJob.job_description,
                    job_responsibilities: updatedJob.job_responsibilities,
                    why_work_with_us: updatedJob.why_work_with_us,
                    application_deadline: applicationDeadline,
                    posting_date: postingDate,
                    salary_range: updatedJob.salary_range
                }
            };

            const result = await jobsCollection.updateOne(
                filter,
                job
            );

            res.send(result);
        });



        //Delete a job
        app.delete("/job/:id", logger, verifyFirebaseToken, async (req, res) => {
            const id = req.params.id;
            if (!ObjectId.isValid(id)) {
                return res.status(400).send({ message: "Invalid job id" });
            }
            const query = {
                _id: new ObjectId(id),
                $or: [
                    { ownerUid: req.user.uid },
                    { userEmail: req.user.email },
                ],
            };
            const result = await jobsCollection.deleteOne(query);
            if (result.deletedCount === 0) {
                return res.status(403).send({ message: "Job not found or ownership forbidden" });
            }
            res.send(result);
        })



        //Pagination releted api
        app.get('/pagedJobs', logger, async (req, res) => {
            const page = Math.max(1, parseInt(req.query.page, 10) || 1);
            const size = Math.min(50, Math.max(1, parseInt(req.query.size, 10) || 5));
            const search = (req.query.search || "").trim();
            const category = (req.query.category || "").trim();
            const query = {};

            if (search) {
                query.job_title = {
                    $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                    $options: "i",
                };
            }
            if (category) {
                if (!validJobCategories.includes(category)) {
                    return res.status(400).send({ message: "Invalid job category" });
                }
                query.job_category = category;
            }

            const count = await jobsCollection.countDocuments(query);
            const result = await jobsCollection.find(query)
                .sort({ posting_date: -1, _id: -1 })
                .skip((page - 1) * size)
                .limit(size)
                .toArray();
            res.send({ jobs: result, count, page, size, totalPages: Math.ceil(count / size) });
        })


        //getting total job count
        app.get('/jobCount', async (req, res) => {
            const search = (req.query.search || "").trim();
            const category = (req.query.category || "").trim();
            const query = {};
            if (search) {
                query.job_title = {
                    $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                    $options: "i",
                };
            }
            if (category) {
                if (!validJobCategories.includes(category)) {
                    return res.status(400).send({ message: "Invalid job category" });
                }
                query.job_category = category;
            }
            const count = await jobsCollection.countDocuments(query);
            res.send({ count });
        })




        // Return only the authenticated user's applications with a compact job snapshot.
        app.get('/appliedJobs', logger, verifyFirebaseToken, async (req, res) => {
            try {
                const applications = await appliedJobsCollection.find({
                    ...applicationOwnerQuery(req.user),
                }).sort({ appliedAt: -1 }).toArray();

                const jobIds = applications
                    .map((application) => application.jobId)
                    .filter((jobId) => ObjectId.isValid(jobId))
                    .map((jobId) => new ObjectId(jobId));
                const jobs = jobIds.length
                    ? await jobsCollection.find({ _id: { $in: jobIds } }).toArray()
                    : [];
                const jobsById = new Map(jobs.map((job) => [job._id.toString(), {
                    _id: job._id,
                    job_title: job.job_title,
                    job_category: job.job_category,
                    salary_range: job.salary_range,
                    posting_date: job.posting_date,
                    application_deadline: job.application_deadline,
                    userName: job.ownerName || job.userName,
                    userEmail: job.ownerEmail || job.userEmail,
                }]));

                res.send(applications.map((application) => ({
                    _id: application._id,
                    jobId: application.jobId,
                    applicantName: application.applicantName || req.user.name || req.user.email.split("@")[0],
                    applicantEmail: req.user.email,
                    resumeLink: application.resumeLink,
                    appliedAt: application.appliedAt,
                    job_category: application.job_category,
                    salary_range: application.salary_range,
                    job: jobsById.get(String(application.jobId)),
                })));
            } catch (error) {
                console.error("Unable to load authenticated applications");
                res.status(500).send({ message: "Unable to load applications" });
            }
        })

        app.get('/job/:id/applicants', logger, verifyFirebaseToken, async (req, res) => {
            try {
                const result = await listJobApplicants({
                    jobId: req.params.id,
                    user: req.user,
                    ObjectId,
                    jobsCollection,
                    applicationsCollection: appliedJobsCollection,
                });
                return res.status(result.status).send(result.body);
            } catch (error) {
                console.error("Unable to load job applicants");
                return res.status(500).send({ message: "Unable to load applicants" });
            }
        });

        app.post('/applyJob', verifyFirebaseToken, async (req, res) => {
            try {
                const result = await submitApplication({
                    jobId: req.body.jobId,
                    resumeLink: req.body.resumeLink,
                    user: req.user,
                    ObjectId,
                    jobsCollection,
                    applicationsCollection: appliedJobsCollection,
                    client,
                });
                return res.status(result.status).send(result.body);
            } catch (error) {
                console.error("Job application failed");
                return res.status(500).send({ message: "Unable to submit application" });
            }
        })


        //APPLY A JOB // WITHOUT updating applicant_number field
        // app.post('/applyJob', async (req, res) => {
        //     const applyJob = req.body;
        //     console.log("Showing Received data from /applyJob Route:", applyJob);
        //     const result = await appliedJobsCollection.insertOne(applyJob);
        //     res.send(result);
        // })

        await indexesReady;
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);

//Mongo Reletaed API Ended

app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).send({ message: "Invalid JSON request body" });
    }
    console.error("Unhandled server error");
    return res.status(500).send({ message: "Internal server error" });
});


if (require.main === module) {
    app.listen(port, () => {
        console.log(`JobPortal server is Running on PORT : ${port}`);
    });
}

module.exports = app;

