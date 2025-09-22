import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";

type User = {
  FIRSTNAME?: string;
  LASTNAME?: string;
  CURRENTPOSITION?: string;
  SKILLS?: string[];
  EMAIL: string;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("http://localhost:3000/user-profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();

        if (!res.ok) {
          toast.error(data.error || "Failed to fetch user profile");
          return;
        }

        setUser(data);
      } catch (err) {
        toast.error("Something went wrong while fetching profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  if (loading) return <div className="text-center mt-20">Loading...</div>;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-100 p-6">
        <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md text-center">
          <h2 className="text-2xl font-bold mb-4">
            Welcome, {user?.FIRSTNAME || user?.EMAIL}!
          </h2>
          <p className="text-gray-600 mb-6">
            {user?.CURRENTPOSITION ? `Position: ${user.CURRENTPOSITION}` : ""}
          </p>

          <button
            onClick={() => navigate("/profile")}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Go to Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
