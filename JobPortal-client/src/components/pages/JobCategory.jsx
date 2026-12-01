import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { useQuery } from "@tanstack/react-query";
import JobCard from "./Home/JobCard";
import { API_URL } from "../../services/api";

const categoryFilters = [
  { label: "All Jobs", value: "" },
  { label: "On-Site", value: "On Site" },
  { label: "Remote", value: "Remote" },
  { label: "Hybrid", value: "Hybrid" },
  { label: "Part-Time", value: "Part-Time" },
];

const JobCategory = () => {
  const jobsQuery = useQuery({
    queryKey: ["jobs", "category-home"],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/jobs`);
      if (!response.ok) throw new Error("Unable to load job categories");
      return response.json();
    },
  });

  const jobs = Array.isArray(jobsQuery.data) ? jobsQuery.data : [];

  return (
    <div className="text-center space-y-4" id="jobsCategory">
      <p className="font-ubuntu text-[#2847FF]">Jobs Category</p>
      <h1 className="text-3xl lg:text-5xl font-ubuntu font-extrabold">Choose Your Desired Category</h1>
      <p className="max-w-lg mx-auto">Explore jobs by your preferred work arrangement.</p>

      {jobsQuery.isLoading && (
        <div className="py-10"><span className="loading loading-spinner loading-lg"></span></div>
      )}
      {jobsQuery.isError && <div className="alert alert-error">{jobsQuery.error.message}</div>}

      {!jobsQuery.isLoading && !jobsQuery.isError && (
        <Tabs>
          <TabList>
            {categoryFilters.map((category) => <Tab key={category.label}>{category.label}</Tab>)}
          </TabList>
          {categoryFilters.map((category) => {
            const filteredJobs = category.value
              ? jobs.filter((job) => job.job_category === category.value)
              : jobs;
            return (
              <TabPanel key={category.label}>
                {filteredJobs.length === 0 ? (
                  <p className="py-10 text-base-content/70">No jobs available in this category.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 my-4">
                    {filteredJobs.slice(0, 9).map((job) => <JobCard key={job._id} job={job} />)}
                  </div>
                )}
              </TabPanel>
            );
          })}
        </Tabs>
      )}
    </div>
  );
};

export default JobCategory;
