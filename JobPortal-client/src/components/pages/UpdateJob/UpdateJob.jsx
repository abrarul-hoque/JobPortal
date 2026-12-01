import { useContext, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import { ToastContainer, toast } from "react-toastify";
import Swal from "sweetalert2";
import { AuthContext } from "../../AuthProvider/AuthProvider";
import { API_URL, authenticatedFetch } from "../../../services/api";

const categories = ["On Site", "Remote", "Hybrid", "Part-Time"];

const UpdateJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const jobQuery = useQuery({
    queryKey: ["job", id],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/job/${id}`);
      if (!response.ok) throw new Error("Unable to load job");
      return response.json();
    },
  });

  const form = useForm();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = form;

  useEffect(() => {
    if (jobQuery.data) {
      reset({
        job_banner: jobQuery.data.job_banner || "",
        job_title: jobQuery.data.job_title || "",
        job_category: jobQuery.data.job_category || "On Site",
        salary_range: jobQuery.data.salary_range || "",
        job_description: jobQuery.data.job_description || "",
        job_responsibilities: jobQuery.data.job_responsibilities || "",
        why_work_with_us: jobQuery.data.why_work_with_us || "",
        posting_date: jobQuery.data.posting_date ? String(jobQuery.data.posting_date).slice(0, 10) : "",
        application_deadline: jobQuery.data.application_deadline ? String(jobQuery.data.application_deadline).slice(0, 10) : "",
      });
    }
  }, [jobQuery.data, reset]);

  const updateJob = useMutation({
    mutationFn: async (values) => {
      const response = await authenticatedFetch(user, `/job/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...values,
          applicants_number: jobQuery.data.applicants_number || 0,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Job update failed");
      return data;
    },
    onSuccess: async () => {
      await Swal.fire("Updated!", "Job has been updated.", "success");
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      queryClient.invalidateQueries({ queryKey: ["myJobs"] });
      queryClient.invalidateQueries({ queryKey: ["job", id] });
      navigate("/myJobs");
    },
    onError: (error) => toast.error(error.message),
  });

  const onSubmit = (values) => {
    if (new Date(values.application_deadline) < new Date(values.posting_date)) {
      toast.error("Application deadline cannot be before the posting date");
      return;
    }
    updateJob.mutate(values);
  };

  if (jobQuery.isLoading) {
    return <div className="min-h-[40vh] flex justify-center items-center"><span className="loading loading-spinner loading-lg"></span></div>;
  }

  if (jobQuery.isError) {
    return <div className="text-center text-error py-20">{jobQuery.error.message}</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <ToastContainer />
      <Helmet><title>Job Portal | Update Job</title></Helmet>
      <h1 className="bg-[#2848ff29] text-2xl md:text-3xl lg:text-5xl font-bold text-center py-12">Update Job</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-4 px-2 md:px-0">
        <label className="form-control w-full">
          <span className="label-text mb-2">Job Banner Image URL</span>
          <input type="url" className="input input-bordered" {...register("job_banner", { required: "Banner URL is required" })} />
          {errors.job_banner && <span className="text-error mt-1">{errors.job_banner.message}</span>}
        </label>

        <div className="grid md:grid-cols-2 gap-4">
          <label className="form-control">
            <span className="label-text mb-2">Job Title</span>
            <input className="input input-bordered" {...register("job_title", { required: "Job title is required", minLength: 3 })} />
            {errors.job_title && <span className="text-error mt-1">{errors.job_title.message}</span>}
          </label>
          <label className="form-control">
            <span className="label-text mb-2">Job Category</span>
            <select className="select select-bordered" {...register("job_category", { required: true })}>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
        </div>

        <label className="form-control w-full">
          <span className="label-text mb-2">Salary Range</span>
          <input className="input input-bordered" {...register("salary_range", { required: "Salary range is required" })} />
        </label>

        <label className="form-control w-full">
          <span className="label-text mb-2">Job Description</span>
          <textarea className="textarea textarea-bordered min-h-28" {...register("job_description", { required: "Description is required", minLength: 20 })} />
        </label>

        <div className="grid md:grid-cols-2 gap-4">
          <label className="form-control">
            <span className="label-text mb-2">Job Responsibilities</span>
            <textarea className="textarea textarea-bordered min-h-24" {...register("job_responsibilities", { required: true })} />
          </label>
          <label className="form-control">
            <span className="label-text mb-2">Why Work With Us</span>
            <textarea className="textarea textarea-bordered min-h-24" {...register("why_work_with_us", { required: true })} />
          </label>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <label className="form-control">
            <span className="label-text mb-2">Posting Date</span>
            <input type="date" className="input input-bordered" {...register("posting_date", { required: true })} />
          </label>
          <label className="form-control">
            <span className="label-text mb-2">Application Deadline</span>
            <input type="date" className="input input-bordered" {...register("application_deadline", { required: true })} />
          </label>
          <label className="form-control">
            <span className="label-text mb-2">Applicant Count</span>
            <input type="number" className="input input-bordered bg-base-200" readOnly value={jobQuery.data.applicants_number || 0} />
          </label>
        </div>

        <button type="submit" className="btn btn-primary w-full mb-8" disabled={isSubmitting || updateJob.isPending}>
          {updateJob.isPending ? "Updating..." : "Update Job"}
        </button>
      </form>
    </div>
  );
};

export default UpdateJob;
