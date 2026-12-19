import { useContext, useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { jsPDF } from "jspdf";
import { ToastContainer, toast } from "react-toastify";
import { AuthContext } from "../../AuthProvider/AuthProvider";
import { authenticatedFetch } from "../../../services/api";
import joBanner from "../../../assets/allJobBanner.jpeg";

const categories = ["On Site", "Remote", "Hybrid", "Part-Time"];

const AppliedJobs = () => {
  const { user } = useContext(AuthContext);
  const [category, setCategory] = useState("");

  const applicationsQuery = useQuery({
    queryKey: ["applications", user?.uid],
    enabled: Boolean(user),
    queryFn: async () => {
      const response = await authenticatedFetch(user, "/appliedJobs");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load applications");
      if (!Array.isArray(data)) throw new Error("Unexpected applications response");
      return data;
    },
  });

  const applications = useMemo(
    () => applicationsQuery.data || [],
    [applicationsQuery.data]
  );
  const filteredApplications = useMemo(() => {
    if (!category) return applications;
    return applications.filter(
      (application) => (application.job?.job_category || application.job_category) === category
    );
  }, [applications, category]);

  const downloadSummary = () => {
    if (filteredApplications.length === 0) {
      toast.info("There are no applications to include in the summary");
      return;
    }

    try {
      const document = new jsPDF();
      let y = 18;
      const addText = (text, fontSize = 11) => {
        document.setFontSize(fontSize);
        const lines = document.splitTextToSize(String(text || "Not provided"), 175);
        if (y + lines.length * 6 > 280) {
          document.addPage();
          y = 18;
        }
        document.text(lines, 18, y);
        y += lines.length * 6 + 3;
      };

      addText("Job Portal - Application Summary", 16);
      addText(`Applicant: ${user?.displayName || user?.email?.split("@")[0]}`);
      addText(`Email: ${user?.email}`);
      addText(`Generated: ${new Date().toLocaleString()}`);
      addText(`Applications: ${filteredApplications.length}`);
      y += 3;

      filteredApplications.forEach((application, index) => {
        addText(`${index + 1}. ${application.job?.job_title || "Job no longer available"}`, 13);
        addText(`Category: ${application.job?.job_category || application.job_category}`);
        addText(`Salary: ${application.job?.salary_range || application.salary_range}`);
        addText(`Employer: ${application.job?.userName || application.job?.ownerEmail || application.job?.userEmail}`);
        addText(`Applied on: ${application.appliedAt ? new Date(application.appliedAt).toLocaleString() : "Not available"}`);
        addText(`Resume/portfolio: ${application.resumeLink}`);
        y += 4;
      });

      document.save("Job Portal-application-summary.pdf");
      toast.success("Application summary downloaded");
    } catch (error) {
      toast.error("Unable to generate the application summary PDF");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-2 md:px-0">
      <ToastContainer />
      <Helmet>
        <title>Job Portal | Applied Jobs</title>
      </Helmet>

      <div className="hero rounded-xl w-full" style={{ backgroundImage: `url(${joBanner})` }}>
        <div className="hero-overlay bg-opacity-60 py-16 rounded-xl"></div>
        <div className="hero-content text-center text-neutral-content">
          <h1 className="text-2xl md:text-5xl font-bold py-16">My Applied Jobs</h1>
        </div>
      </div>

      {applicationsQuery.isLoading && (
        <div className="flex justify-center py-16">
          <span className="loading loading-spinner loading-lg" aria-label="Loading applications"></span>
        </div>
      )}

      {applicationsQuery.isError && (
        <div className="alert alert-error my-6" role="alert">{applicationsQuery.error.message}</div>
      )}

      {!applicationsQuery.isLoading && !applicationsQuery.isError && (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 my-6">
            <label className="form-control">
              <span className="label-text mb-1">Filter by job category</span>
              <select
                className="select select-bordered"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((jobCategory) => (
                  <option key={jobCategory} value={jobCategory}>{jobCategory}</option>
                ))}
              </select>
            </label>
            <button type="button" className="btn btn-primary" onClick={downloadSummary}>
              Download Application Summary PDF
            </button>
          </div>

          {applications.length === 0 && (
            <div className="text-center py-12">
              <h2 className="text-2xl mb-5">You have not applied to any Job yet</h2>
              <Link to="/allJobs" className="btn btn-success">Browse Jobs</Link>
            </div>
          )}

          {applications.length > 0 && filteredApplications.length === 0 && (
            <p className="text-center py-12">No applications match this category.</p>
          )}

          <div className="grid gap-4 mb-10">
            {filteredApplications.map((application) => {
              const job = application.job;
              return (
                <article key={application._id} className="card bg-base-100 shadow border">
                  <div className="card-body">
                    <h2 className="card-title">{job?.job_title || "Job no longer available"}</h2>
                    <div className="grid sm:grid-cols-2 gap-2 text-sm">
                      <p><b>Applicant:</b> {application.applicantName || user?.displayName || user?.email?.split("@")[0]}</p>
                      <p><b>Email:</b> {application.applicantEmail || user?.email}</p>
                      <p><b>Category:</b> {job?.job_category || application.job_category || "Unavailable"}</p>
                      <p><b>Salary:</b> {job?.salary_range || application.salary_range || "Unavailable"}</p>
                      <p><b>Applied on:</b> {application.appliedAt ? new Date(application.appliedAt).toLocaleString() : "Unavailable"}</p>
                    </div>
                    <div className="card-actions justify-end">
                      {job && <Link to={`/job/${job._id}`} className="btn btn-outline btn-sm">View Job</Link>}
                      <a
                        className="btn btn-outline btn-sm"
                        href={application.resumeLink}
                        target="_blank"
                        rel="noreferrer"
                      >View Resume/Portfolio</a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default AppliedJobs;
