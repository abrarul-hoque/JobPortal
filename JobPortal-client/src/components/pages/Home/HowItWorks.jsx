import { FaChevronCircleRight, FaSearch, FaUserPlus } from 'react-icons/fa';
import { ImProfile } from "react-icons/im";
import './HowItWorks.css';

const HowItWorks = () => {
    return (
        <div className='text-center space-y-4'>
            <p className='font-ubuntu text-[#2847FF]'>How it works</p>
            <h1 className='text-3xl lg:text-5xl font-ubuntu font-extrabold '>Follow Easy Four Steps</h1>
            <div className='flex justify-center'>
                <p className='max-w-lg text-center'>
                    Discover your dream job with ease on Job Portal. Just follow our simple four-step process: Sign up, Explore, Apply, and Track. Your next career move is just a few clicks away!</p>
            </div>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                <div className="shadow-lg rounded p-6 how-it-work-card">
                    <div className='flex justify-center searchIcon mx-auto bg-[#2847FF] p-6 w-16 rounded-xl'>
                        <ImProfile />
                    </div>
                    <h1 className='text-2xl font-bold'>Create Your Profile</h1>
                    <p>Sign up and add your details so employers can learn about your experience.</p>
                </div>
                <div className="shadow-lg rounded p-6 how-it-work-card">
                    <div className='flex justify-center searchIcon mx-auto bg-[#2847FF] p-6 w-16 rounded-xl'>
                        <FaSearch className='' />
                    </div>
                    <h1 className='text-2xl font-bold'>Explore Jobs</h1>
                    <p>Browse current openings and narrow the list by title or job category.</p>
                </div>
                <div className="shadow-lg rounded p-6 how-it-work-card">
                    <div className='flex justify-center searchIcon mx-auto bg-[#2847FF] p-6 w-16 rounded-xl'>
                        <FaUserPlus />
                    </div>
                    <h1 className='text-2xl font-bold'>Apply for a Job</h1>
                    <p>Choose an opportunity and submit your application with a resume or portfolio link.</p>
                </div>
                <div className="shadow-lg rounded p-6 how-it-work-card">
                    <div className='flex justify-center searchIcon mx-auto bg-[#2847FF] p-6 w-16 rounded-xl'>
                        <FaChevronCircleRight />
                    </div>
                    <h1 className='text-2xl font-bold'>Track Applications</h1>
                    <p>Review your submitted applications and revisit the job details anytime.</p>
                </div>

            </div>
        </div>
    );
};

export default HowItWorks;