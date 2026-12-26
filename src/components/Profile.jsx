import EditProfile from "./EditProfile";
import { useSelector } from "react-redux";

const Profile = () => {
  const user = useSelector((store) => store.user);

  if (!user) return null;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <header className="mb-8">
        <span className="badge badge-primary badge-outline mb-3">
          Your Professional Identity
        </span>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
          My Profile
        </h1>

        <p className="text-sm sm:text-base opacity-70 mt-2">
          Showcase your technical expertise, enhance your profile with AI and
          discover better developer connections.
        </p>
      </header>

      <EditProfile key={user._id} user={user} />
    </div>
  );
};

export default Profile;
