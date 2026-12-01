
##Assignment_ID: assignment_category_0003

# [Job Portal] (https://job-portal-abrar.netlify.app/)
# [Live Link] (https://job-portal-abrar.netlify.app/)


<b>Description:</b>
Welcome to our Job Portal, your ultimate destination for career advancement and talent acquisition. Our platform connects job seekers with top employers, offering a seamless experience for finding and filling job opportunities. With advanced search tools, personalized profiles, and intuitive job matching algorithms, we empower both job seekers and employers to discover their perfect fit. Whether you're searching for your dream job or seeking exceptional talent, our Job Portal is here to make your journey smoother, faster, and more rewarding. Join us today and take the next step towards your professional success! <br/>
<b>Features:</b>
<li><b>Job Listings: </b> Browse through a wide range of job listings categorized by industry, location, and job type.</li>
<li><b>User Authentication:</b>  Secure user authentication system for both job seekers and recruiters.</li>
<li><b>Profile Management:</b> Users can create and manage their profiles, including personal information, resumes, change photo on website.
</li>
<li><b>Responsive Design:</b>A responsive and mobile-friendly interface for seamless user experience across devices.
</li>

<li></li>
<li></li>


<br/>
<br/>
<br/>

<b>Technologies Used</b> <br/>
<b>Frontend:</b> React.js, React Router, CSS, DaisyUi, React-Awosome Component, LottieAnimation etc. <br/>
<b>Backend:</b> Node.js, Express.js <br/>
<b>Database:</b> MongoDB  <br/>
<b>Authentication:</b>GoogleFirebase, JSON Web Tokens (JWT) <br/>
<b>Database:</b> MongoDB  <br/>
<b>Deployment:</b>  Netlify (for frontend), Vercel (for backend) <br/>

## Authentication Environment

Copy `.env.example` to `.env` and configure the Firebase web app variables:

- `VITE_API_URL`
- `VITE_APIKEY`
- `VITE_AUTHDOMAIN`
- `VITE_PROJECTID`
- `VITE_STORAGEBUCKET`
- `VITE_MESSAGINGSENDERID`
- `VITE_APPID`

Set `VITE_API_URL` to the running backend URL (`http://localhost:5000` for local
development). Production deployments must configure it to the deployed JobPortal
API URL before building the frontend; the client no longer falls back to the
obsolete backend deployment.

Do not add Firebase Admin private credentials or MongoDB credentials to the frontend environment.




