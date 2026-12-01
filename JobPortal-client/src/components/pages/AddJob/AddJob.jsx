import { useContext } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import { ToastContainer, toast } from "react-toastify";
import { AuthContext } from "../../AuthProvider/AuthProvider";
import { authenticatedFetch } from "../../../services/api";

const categories = ["On Site", "Remote", "Hybrid", "Part-Time"];

const AddJob = () => {
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      job_banner: "",
      job_title: "",
      job_category: "On Site",
      salary_range: "",
      job_description: "",
      job_responsibilities: "",
      why_work_with_us: "",
      posting_date: new Date().toISOString().slice(0, 10),
      application_deadline: "",
      applicants_number: 0,
    },
  });

  const createJob = useMutation({
    mutationFn: async (values) => {
      const response = await authenticatedFetch(user, "/jobs", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          applicants_number: 0,
          userEmail: user.email,
          userName: user.displayName || user.email,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Job post failed");
      }
      return data;
    },
    onSuccess: () => {
      toast.success("Job posted successfully");
      reset();
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["myJobs"] });
    },
    onError: (error) => toast.error(error.message),
  });

  // const onSubmit = (values) => {
  //   if (new Date(values.application_deadline) < new Date(values.posting_date)) {
  //     toast.error("Application deadline cannot be before the posting date");
  //     return;
  //   }
  //   createJob.mutate(values);
  // };

  //new onsubmit function with validation for application deadline

  const onSubmit = (values) => {
    const postingDate = values.posting_date;
    const deadline = values.application_deadline;

    if (!postingDate || !deadline) {
      toast.error("Posting date and application deadline are required");
      return;
    }

    // HTML date inputs return YYYY-MM-DD.
    const isValidDate = (date) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

      const parsed = new Date(`${date}T00:00:00`);

      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.getFullYear() === Number(date.slice(0, 4)) &&
        parsed.getMonth() + 1 === Number(date.slice(5, 7)) &&
        parsed.getDate() === Number(date.slice(8, 10))
      );
    };

    if (!isValidDate(postingDate) || !isValidDate(deadline)) {
      toast.error("Please enter valid dates");
      return;
    }

    if (deadline < postingDate) {
      toast.error("Application deadline cannot be before the posting date");
      return;
    }

    createJob.mutate(values);
  };


  return (
    <div className="max-w-6xl mx-auto">
      <ToastContainer />
      <Helmet>
        <title>Job Portal | Post a Job</title>
      </Helmet>
      <h1 className="bg-[#2848ff29] text-2xl md:text-3xl lg:text-5xl font-bold text-center py-12">
        Add A Job
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-4 px-2 md:px-0">
        <label className="form-control w-full">
          <span className="label-text mb-2">Job Banner Image URL</span>
          <input
            type="url"
            className="input input-bordered w-full"
            placeholder="https://example.com/job-banner.jpg"
            {...register("job_banner", {
              required: "Job banner URL is required",
              pattern: {
                value: /^https?:\/\/.+/,
                message: "Enter a valid HTTP or HTTPS URL",
              },
            })}
          />
          {errors.job_banner && <span className="text-error mt-1">{errors.job_banner.message}</span>}
        </label>

        <div className="grid md:grid-cols-2 gap-4">
          <label className="form-control">
            <span className="label-text mb-2">Job Title</span>
            <input
              className="input input-bordered"
              {...register("job_title", { required: "Job title is required", minLength: 3 })}
            />
            {errors.job_title && <span className="text-error mt-1">{errors.job_title.message}</span>}
          </label>

          <label className="form-control">
            <span className="label-text mb-2">Job Category</span>
            <select className="select select-bordered" {...register("job_category", { required: true })}>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <label className="form-control">
            <span className="label-text mb-2">Employer Name</span>
            <input
              className="input input-bordered bg-base-200"
              value={user?.displayName || ""}
              readOnly
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-2">Employer Email</span>
            <input
              className="input input-bordered bg-base-200"
              value={user?.email || ""}
              readOnly
            />
          </label>
        </div>

        <label className="form-control w-full">
          <span className="label-text mb-2">Salary Range</span>
          <input
            className="input input-bordered"
            placeholder="Example: 50000-80000 BDT / Month"
            {...register("salary_range", { required: "Salary range is required" })}
          />
          {errors.salary_range && <span className="text-error mt-1">{errors.salary_range.message}</span>}
        </label>

        <label className="form-control w-full">
          <span className="label-text mb-2">Job Description</span>
          <textarea
            className="textarea textarea-bordered min-h-28"
            {...register("job_description", { required: "Job description is required", minLength: 20 })}
          />
          {errors.job_description && <span className="text-error mt-1">{errors.job_description.message}</span>}
        </label>

        <div className="grid md:grid-cols-2 gap-4">
          <label className="form-control">
            <span className="label-text mb-2">Job Responsibilities</span>
            <textarea
              className="textarea textarea-bordered min-h-24"
              {...register("job_responsibilities", { required: "Responsibilities are required" })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-2">Why Work With Us</span>
            <textarea
              className="textarea textarea-bordered min-h-24"
              {...register("why_work_with_us", { required: "This field is required" })}
            />
          </label>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <label className="form-control">
            <span className="label-text mb-2">Posting Date</span>
            {/* <input type="date" className="input input-bordered" 
            {...register("posting_date", { required: true })} 
            /> */}
            <input
              type="date"
              className="input input-bordered"
              {...register("posting_date", { required: true })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-2">Application Deadline</span>
            {/* <input type="date" className="input input-bordered"
              {...register("application_deadline", { required: "Deadline is required" })}
            /> */}

            <input
              type="date"
              min={watch("posting_date")}
              className="input input-bordered"
              {...register("application_deadline", {
                required: "Deadline is required",
              })}
            />

            {errors.application_deadline && <span className="text-error mt-1">{errors.application_deadline.message}</span>}
          </label>
          <label className="form-control">
            <span className="label-text mb-2">Applicant Count</span>
            <input type="number" className="input input-bordered bg-base-200" readOnly value={0} />
          </label>
        </div>

        <button type="submit" className="btn btn-primary w-full mb-8" disabled={isSubmitting || createJob.isPending}>
          {createJob.isPending ? "Posting..." : "Post Job"}
        </button>
      </form>
    </div>
  );
};

export default AddJob;
