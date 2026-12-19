import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import Root from './components/Root/Root.jsx';
import NotFound from './components/pages/NotFound.jsx';
import Login from './components/pages/Login.jsx';
import Register from './components/pages/Register.jsx';
import AuthProvider from './components/AuthProvider/AuthProvider.jsx';
import UserProfile from './components/pages/UserProfile.jsx';
import Home from './components/pages/Home/Home.jsx';
import AddJob from './components/pages/AddJob/AddJob.jsx';
import PrivateRoute from './components/PrivateRoute/PrivateRoute.jsx';
import JobDetails from './components/pages/JobDetails/JobDetails.jsx';
import JobApplicants from './components/pages/JobApplicants/JobApplicants.jsx';
import AllJobs from './components/pages/AllJobs/AllJobs.jsx';
import MyJobs from './components/pages/MyJobs/MyJobs.jsx';
import UpdateJob from './components/pages/UpdateJob/UpdateJob.jsx';
import AppliedJobs from './components/pages/AppliedJobs/AppliedJobs.jsx';
import Blogs from './components/pages/Blogs/Blogs.jsx';
import TokenBlog from './components/pages/Blogs/TokenBlog.jsx';
import ExpressBlog from './components/pages/Blogs/ExpressBlog.jsx';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
// import ThemeProvider from './components/ThemeProvider/ThemeProvider.jsx';


const router = createBrowserRouter([
  {
    path: "/",
    element: <Root></Root>,
    errorElement: <NotFound></NotFound>,
    children: [
      {
        path: "/",
        element: <Home></Home>,
      },
      {
        path: "/allJobs",
        element: <AllJobs></AllJobs>,
      },
      {
        path: "/myJobs",
        element: <PrivateRoute><MyJobs></MyJobs></PrivateRoute>
      },
      {
        path: "/postJob",
        element: <PrivateRoute><AddJob></AddJob></PrivateRoute>
      },
      {
        path: "/updateJob/:id",
        element: <PrivateRoute><UpdateJob></UpdateJob> </PrivateRoute>
      },
      {
        path: "/job/:id",
        element: <PrivateRoute><JobDetails></JobDetails></PrivateRoute>
      },
      {
        path: "/job/:id/applicants",
        element: <PrivateRoute><JobApplicants></JobApplicants></PrivateRoute>
      },
      {
        path: "/userProfile",
        element: <PrivateRoute><UserProfile></UserProfile></PrivateRoute>
      },
      {
        path: "/appliedJobs",
        element: <PrivateRoute><AppliedJobs></AppliedJobs> </PrivateRoute>
      },
      {
        path: "/login",
        element: <Login></Login>
      },
      {
        path: "/blogs",
        element: <Blogs></Blogs>
      },
      {
        path: "/register",
        element: <Register></Register>
      },
      {
        path: "/TokenBlog",
        element: <TokenBlog></TokenBlog>
      },
      {
        path: "/expressNest",
        element: <ExpressBlog></ExpressBlog>
      },

    ]
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* <ThemeProvider> */}

    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </AuthProvider>

    {/* </ThemeProvider> */}
  </React.StrictMode>,
)
