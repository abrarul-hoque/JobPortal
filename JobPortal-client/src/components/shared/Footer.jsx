import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <div className='bg-base-200'>
            <footer className="footer p-10  text-base-content max-w-6xl mx-auto">
                <aside>
                    <h1 className='text-3xl font-extrabold'>Career<span className="text-[#2847FF]">Connect</span></h1>
                    <p className='w-full md:max-w-1/4 lg:max-w-96'>Welcome to our <b>Job Portal</b> – your ultimate destination for career opportunities! Discover a diverse range of job listings, from entry-level positions to executive roles, tailored to match your skills and aspirations. Explore, apply, and embark on your next professional journey with us!</p>
                </aside>
                <nav>
                    <h6 className="footer-title">Services</h6>
                    <Link to="/allJobs" className="link link-hover">Job Posting</Link>
                    <Link to="/allJobs" className="link link-hover">Apply for Jobs</Link>
                    <Link to="/postJob" className="link link-hover">Post a Job</Link>
                    <Link to="/allJobs" className="link link-hover">Advertisement</Link>

                </nav>
                <nav>
                    <h6 className="footer-title">Company</h6>
                    <Link to="/about" className="link link-hover">About Us</Link>
                    <Link to="/contact" className="link link-hover">Contact Us</Link>
                    <Link to="/allJobs" className="link link-hover">All Jobs</Link>
                    <Link to="/myJobs" className="link link-hover">My Jobs</Link>
                </nav>
                <nav>
                    <h6 className="footer-title">Legal</h6>
                    <span className="link link-hover">Terms of use</span>
                    <span className="link link-hover">Privacy policy</span>
                    <span className="link link-hover">Cookie policy</span>
                </nav>
            </footer>
        </div>
    );
};

export default Footer;