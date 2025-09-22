import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";

type User = {
  ID?: number;
  EMAIL: string;
  FIRSTNAME?: string;
  LASTNAME?: string;
  CURRENTPOSITION?: string;
  SKILLS?: string[];
  ISONBOARDED: number;
};

const Profile = () => {
  const token = localStorage.getItem("token");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("http://localhost:3000/user-profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Failed to fetch profile");
          return;
        }
        setUser(data);
      } catch (err) {
        toast.error("Error fetching profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token]);

  const handleSkillAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && skillInput.trim() && user) {
      e.preventDefault();
      setUser({ ...user, SKILLS: [...(user.SKILLS || []), skillInput.trim()] });
      setSkillInput("");
    }
  };

  const handleSkillRemove = (skill: string) => {
    if (!user) return;
    setUser({ ...user, SKILLS: (user.SKILLS || []).filter((s) => s !== skill) });
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      const res = await fetch("http://localhost:3000/user-profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ change: user }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to update profile");
        return;
      }

      toast.success("Profile updated successfully!");
      setEditing(false);
    } catch (err) {
      toast.error("Something went wrong");
    }
  };

  if (loading) return <div className="text-center mt-20">Loading...</div>;
  if (!user) return <div className="text-center mt-20">No user data</div>;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex justify-center items-start p-6 bg-gray-100">
        <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
          <h2 className="text-2xl font-bold mb-6 text-center">Profile</h2>

          <label className="block text-gray-700 mt-2">Email</label>
          <input
            type="email"
            value={user.EMAIL}
            disabled
            className="border rounded p-2 w-full bg-gray-100"
          />

          <label className="block text-gray-700 mt-2">First Name</label>
          <input
            type="text"
            value={user.FIRSTNAME || ""}
            disabled={!editing}
            onChange={(e) => setUser({ ...user, FIRSTNAME: e.target.value })}
            className={`border rounded p-2 w-full ${editing ? "" : "bg-gray-100"}`}
          />

          <label className="block text-gray-700 mt-2">Last Name</label>
          <input
            type="text"
            value={user.LASTNAME || ""}
            disabled={!editing}
            onChange={(e) => setUser({ ...user, LASTNAME: e.target.value })}
            className={`border rounded p-2 w-full ${editing ? "" : "bg-gray-100"}`}
          />

          <label className="block text-gray-700 mt-2">Current Position</label>
          <input
            type="text"
            value={user.CURRENTPOSITION || ""}
            disabled={!editing}
            onChange={(e) => setUser({ ...user, CURRENTPOSITION: e.target.value })}
            className={`border rounded p-2 w-full ${editing ? "" : "bg-gray-100"}`}
          />

          <label className="block text-gray-700 mt-2">Skills</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {(user.SKILLS || []).map((skill, idx) => (
              <span
                key={idx}
                className="bg-blue-200 text-blue-800 px-2 py-1 rounded-full flex items-center gap-1"
              >
                {skill}
                {editing && (
                  <button
                    type="button"
                    onClick={() => handleSkillRemove(skill)}
                    className="text-red-600 font-bold"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
          {editing && (
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillAdd}
              placeholder="Type skill and press Enter"
              className="border rounded p-2 w-full mb-2"
            />
          )}

          <div className="flex justify-between mt-6">
            <button
              onClick={() => setEditing(!editing)}
              className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
            >
              {editing ? "Cancel" : "Edit"}
            </button>
            {editing && (
              <button
                onClick={handleSave}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Save
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
