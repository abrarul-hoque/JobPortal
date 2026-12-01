import { createContext, useEffect, useState } from 'react';
import { GithubAuthProvider, GoogleAuthProvider, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile } from "firebase/auth";
import app from '../Firebase/firebase.config';

export const AuthContext = createContext(null);
const auth = getAuth(app);


const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState("member");


    //Creating an User
    const createUser = (email, password) => {
        setLoading(true);
        return createUserWithEmailAndPassword(auth, email, password);
    }

    // Sign In user
    const signInUser = (email, password) => {
        setLoading(true);
        return signInWithEmailAndPassword(auth, email, password);
    }


    useEffect(() => {
        const unSubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                try {
                    const tokenResult = await currentUser.getIdTokenResult();
                    setRole(tokenResult.claims.role || "member");
                } catch {
                    setRole("member");
                }
            } else {
                setRole("member");
            }
            setLoading(false);
        });
        return () => {
            unSubscribe();
        }
    }, []);



    // Google sign in
    const googleProvider = new GoogleAuthProvider();
    const signInWithGoogle = () => {
        setLoading(true)
        return signInWithPopup(auth, googleProvider);
    }

    // Github Sign in
    const githubProvider = new GithubAuthProvider;
    const signInWithGithub = () => {
        return signInWithPopup(auth, githubProvider);
    }

    // //Facebook Login
    // const facebookProvider = new FacebookAuthProvider;
    // const signInWithFacebook = () => {
    //     return signInWithPopup(auth, facebookProvider);
    // }

    // //Twitter Loin
    // const twitterProvider = new TwitterAuthProvider;
    // const signInWithTwitter = () => {
    //     return signInWithPopup(auth, twitterProvider);
    // }

    const updateUserNamePhoto = (displayName, photo) => {
        return updateProfile(auth.currentUser, displayName, photo);
    }

    // Save user Name & Photo URL on Register
    const saveUserProfileOnRegister = (name, image) => {
        return updateProfile(auth.currentUser, {
            displayName: name,
            photoURL: image
        })
    }


    const logOut = () => {
        setLoading(true);
        return signOut(auth);
    }

    const authInfo = {
        loading,
        user,
        role,
        setUser,
        createUser,
        signInUser,
        updateUserNamePhoto,
        signInWithGoogle,
        signInWithGithub,
        // signInWithFacebook,
        // signInWithTwitter,
        saveUserProfileOnRegister,
        logOut,
    }

    return (
        <AuthContext.Provider value={authInfo}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;