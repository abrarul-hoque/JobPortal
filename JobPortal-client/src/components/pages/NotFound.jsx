import { Link, useRouteError } from 'react-router-dom';
import errorImg from '../../assets/error.svg';
import Lottie from 'react-lottie';
import notFimg from '../../assets/not-found.json';

const NotFound = () => {
    const error = useRouteError();
    const isNotFound = error?.status === 404;


    const avater = {
        loop: true,
        autoplay: true,
        animationData: notFimg,
        rendererSettings: {
            preserveAspectRatio: "xMidYMid slice"
        }
    };


    return (
        <div className='max-w-6xl mx-auto text-center'>
            <div className='flex justify-center my-8'>

                {isNotFound ? <Lottie
                    options={avater}
                    height={300}
                    width={450}
                /> : <img className='max-w-96 w-auto ' src={errorImg} alt="" />}
                {/* {error.status === 404 && <img className='max-w-96 w-auto ' src={notFound} alt="" />} */}
            </div>
            <h1 className='text-4xl my-4 text-[#2847FF] font-bold'>
                {isNotFound ? 'Page Not Found' : 'Something went wrong'}
            </h1>
            <p>
                {isNotFound
                    ? "The page you're looking for doesn't exist or may have moved."
                    : "We couldn't load this page. Please try again."}
            </p>
            <Link to="/" className='btn btn-success my-6'>Go to Home</Link>
        </div>
    );
};

export default NotFound;