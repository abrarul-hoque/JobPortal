import { useContext, useState } from "react";
import { Helmet } from "react-helmet";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { AuthContext } from "../../AuthProvider/AuthProvider";
import { ToastContainer, toast } from "react-toastify";
import { API_URL, authenticatedFetch } from "../../../services/api";

// const getApplicationDeadline = (value) => {
//     let deadline;
//     const dateOnly = typeof value === "string" && value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

//     if (dateOnly) {
//         const [, year, month, day] = dateOnly;
//         deadline = new Date(Number(year), Number(month) - 1, Number(day));
//         if (
//             deadline.getFullYear() !== Number(year)
//             || deadline.getMonth() !== Number(month) - 1
//             || deadline.getDate() !== Number(day)
//         ) {
//             return null;
//         }
//     } else {
//         deadline = new Date(value);
//     }

//     if (Number.isNaN(deadline.getTime())) return null;
//     deadline.setHours(23, 59, 59, 999);
//     return deadline;
// };

const getApplicationDeadline = (value) => {
    if (!value || typeof value !== "string") return null;

    const dateString = value.trim();

    let year, month, day;

    // Existing MongoDB format: DD/MM/YYYY
    const dmy = dateString.match(
        /^(\d{2})\/(\d{2})\/(\d{4})$/
    );

    // New database format: YYYY-MM-DD
    const ymd = dateString.match(
        /^(\d{4})-(\d{2})-(\d{2})$/
    );

    if (dmy) {
        [, day, month, year] = dmy;
    } else if (ymd) {
        [, year, month, day] = ymd;
    } else {
        return null;
    }

    const deadline = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        23, 59, 59, 999
    );

    if (
        deadline.getFullYear() !== Number(year) ||
        deadline.getMonth() !== Number(month) - 1 ||
        deadline.getDate() !== Number(day)
    ) {
        return null;
    }

    return deadline;
};




const JobDetails = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const [errorMessage, setErrorMessage] = useState("");
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { register, handleSubmit, reset } = useForm();

    const getApplicationBlockReason = (job) => {
        const deadline = getApplicationDeadline(job.application_deadline);
        if (!deadline) {
            return "This job has an invalid application deadline";
        }

        if (user?.uid === job.ownerUid || user?.email === job.userEmail || user?.email === job.ownerEmail) {
            return "you cannot apply to your own job";
        }
        if (deadline < new Date()) {
            return "Application deadline is expired";
        }
        return "";
    };

    const jobQuery = useQuery({
        queryKey: ["job", id],
        queryFn: async () => {
            const response = await fetch(`${API_URL}/job/${id}`);
            if (!response.ok) throw new Error("Unable to load job details");
            return response.json();
        },
    });

    const applyMutation = useMutation({
        mutationFn: async (resumeLink) => {
            const response = await authenticatedFetch(user, "/applyJob", {
                method: "POST",
                body: JSON.stringify({
                    jobId: id,
                    resumeLink,
                }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Application failed");
            return data;
        },
        onSuccess: () => {
            toast.success("Applied successfully");
            reset();
            queryClient.invalidateQueries({ queryKey: ["job", id] });
            queryClient.invalidateQueries({ queryKey: ["jobs"] });
            queryClient.invalidateQueries({ queryKey: ["applications", user?.uid] });
            setTimeout(() => navigate("/allJobs"), 1200);
        },
        onError: (error) => {
            setErrorMessage(error.message);
            toast.error(error.message);
        },
    });

    if (jobQuery.isLoading) {
        return <div className="min-h-[40vh] flex justify-center items-center"><span className="loading loading-spinner loading-lg"></span></div>;
    }
    if (jobQuery.isError) {
        return <div className="text-center text-error py-20">{jobQuery.error.message}</div>;
    }

    const job = jobQuery.data;
    const { job_title, job_banner, job_category, salary_range, job_description, job_responsibilities, why_work_with_us, posting_date, application_deadline, applicants_number, userName, userEmail, ownerName, ownerEmail } = job;
    const applyBlockReason = getApplicationBlockReason(job);

    const handleApplyJob = ({ resumeLink }) => {
        resumeLink = resumeLink.trim();

        const blockReason = getApplicationBlockReason(jobQuery.data);
        if (blockReason) {
            setErrorMessage(blockReason);
            return;
        }
        if (!resumeLink) {
            setErrorMessage("Please provide a resume or portfolio link");
            return;
        }
        setErrorMessage("");
        applyMutation.mutate(resumeLink);
    };

    return (
        <div className="max-w-6xl mx-auto">
            <ToastContainer />

            <Helmet>
                <title>Job Portal | {job_title}</title>
                <meta name="description" content="Helmet application" />
            </Helmet>


            <div className="hero" style={{ backgroundImage: `url(${job_banner || "https://i.ibb.co/DCTynTM/all-Job-Banner.jpg"})` }}>
                <div className="hero-overlay bg-opacity-60 py-20"></div>
                <div className="hero-content text-center text-neutral-content">
                    <div className="max-w-md">
                        <h1 className=' text-2xl md:text-3xl lg:text-5xl font-ubuntu font-bold text-center py-24'>Job Details</h1>
                    </div>
                </div>
            </div>
            <div className="flex flex-col lg:flex-row my-8 gap-4">
                <div className="w-full lg:w-1/3">
                    <img src={job_banner} alt="" className="rounded-xl" />
                    <div>
                        <h1 className="text-xl font-bold my-6 font-ubuntu">Job Details</h1>
                        <div className="space-y-3">
                            <p><span className="text-gray-600 font-bold">Salary:</span> {salary_range}/Year</p>
                            <p><span className="text-gray-600 font-bold">Posted On:</span> {posting_date}</p>
                            <p><span className="text-gray-600 font-bold">Job Type:</span> {job_category}</p>
                        </div>
                    </div>
                </div>
                <div className="w-full lg:w-2/3">
                    <h1 className="text-4xl font-bold mb-4 font-ubuntu">{job_title}</h1>
                    <div className="flex flex-row justify-between ">
                        <p><span className="text-gray-800 font-bold">Deadline: </span> {application_deadline}</p>
                        <p><span className="text-gray-800 font-bold">Applicants: </span> {applicants_number}</p>
                    </div>
                    <p className="my-2"><b>Employer:</b> {ownerName || userName || ownerEmail || userEmail || "Not provided"}</p>
                    {(ownerEmail || userEmail) && (
                        <p className="my-2"><b>Employer email:</b> {ownerEmail || userEmail}</p>
                    )}
                    <p className="my-2 text-justify">{job_description}</p>
                    <div>
                        <h1 className="text-xl font-bold mt-4 font-ubuntu">Job Responsibilities</h1>
                        <p className="my-2 text-justify">{job_responsibilities}</p>
                    </div>
                    <div>
                        <h1 className="text-xl font-bold mt-4 font-ubuntu">Why you Work with us</h1>
                        <p className="my-2 text-justify">{why_work_with_us}</p>
                    </div>
                    <button
                        type="button"
                        className="btn bg-[#2847ff] hover:bg-[#122fd2] text-white my-6"
                        disabled={Boolean(applyBlockReason) || applyMutation.isPending}
                        onClick={() => {
                            setErrorMessage("");
                            document.getElementById('my_modal_3').showModal();
                        }}
                    >
                        Apply this Job
                    </button>
                    {applyBlockReason && <p className="text-red-600 mb-4">{applyBlockReason}</p>}
                </div>

            </div>
            {/* You can open the modal using document.getElementById('ID').showModal() method */}

            <dialog id="my_modal_3" className="modal">
                <div className="modal-box">
                    <form method="dialog">
                        {/* if there is a button in form, it will close the modal */}
                        <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2 text-red-600">✕</button>
                    </form>
                    <h3 className="font-bold text-lg"><span className="font-semibold">Apply for</span> {job_title}</h3>
                    <p className="py-4">Application Deadline: {application_deadline}</p>
                    <div>
                        <form onSubmit={handleSubmit(handleApplyJob)}>
                            <label className="form-control w-full">
                                <div className="label" disabled>
                                    <span className="label-text">Your name</span>
                                </div>
                                <input type="text" value={user?.displayName || user?.email?.split("@")[0] || ""} placeholder="Your name" className="input input-bordered w-full" readOnly />
                            </label>
                            <label className="form-control w-full">
                                <div className="label" disabled>
                                    <span className="label-text">Your Email</span>
                                </div>
                                <input type="email" value={user?.email || ""} placeholder="Your email" className="input input-bordered w-full" readOnly />
                            </label>
                            <label className="form-control w-full">
                                <div className="label" >
                                    <span className="label-text">Your Resume/Portfolio Link</span>
                                </div>
                                <input
                                    type="url"
                                    placeholder="Enter your resume or portfolio link"
                                    className="input input-bordered w-full"
                                    {...register("resumeLink", { required: true })}
                                />
                            </label>

                            <button type="submit" className="btn bg-[#2847ff] hover:bg-[#122fd2] text-white my-6" disabled={applyMutation.isPending}>
                                {applyMutation.isPending ? "Applying..." : "Apply"}
                            </button>
                            <span className="text-red-500 ml-4">{errorMessage}</span>
                        </form>
                    </div>
                </div>
            </dialog>
        </div>
    );
};

export default JobDetails;