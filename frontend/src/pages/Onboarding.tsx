import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

type User = {
  firstName?: string;
  lastName?: string;
  currentPosition?: string;
  skills?: string[];
  isOnboarded: number;
};

const Onboarding = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<User>({
    firstName: "",
    lastName: "",
    currentPosition: "",
    skills: [],
    isOnboarded: true,
  });

  const [skillInput, setSkillInput] = useState("");

  const handleNext = () => setStep((s) => s + 1);
  const handleBack = () => setStep((s) => s - 1);

  const handleSkillAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      setFormData({
        ...formData,
        skills: [...(formData.skills || []), skillInput.trim()],
      });
      setSkillInput("");
    }
  };

  const handleSkillRemove = (skill: string) => {
    setFormData({
      ...formData,
      skills: (formData.skills || []).filter((s) => s !== skill),
    });
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch("http://localhost:3000/user-profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          change: { ...formData, isOnboarded: true },
        }),
      });

      if (res.ok) {
        navigate("/dashboard");
      } else {
        console.error("Onboarding failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const steps = [
    {
      label: "First Name",
      element: (
        <input
          type="text"
          value={formData.firstName}
          onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
          className="border rounded p-2 w-full"
          placeholder="Enter your first name"
        />
      ),
    },
    {
      label: "Last Name",
      element: (
        <input
          type="text"
          value={formData.lastName}
          onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
          className="border rounded p-2 w-full"
          placeholder="Enter your last name"
        />
      ),
    },
    {
      label: "Current Position",
      element: (
        <input
          type="text"
          value={formData.currentPosition}
          onChange={(e) => setFormData({ ...formData, currentPosition: e.target.value })}
          className="border rounded p-2 w-full"
          placeholder="e.g. Backend Developer"
        />
      ),
    },
    {
      label: "Skills",
      element: (
        <div className="w-full">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleSkillAdd}
            className="border rounded p-2 w-full"
            placeholder="Type a skill and press Enter"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {(formData.skills || []).map((skill, idx) => (
              <span
                key={idx}
                className="bg-blue-200 text-blue-800 px-2 py-1 rounded-full text-sm flex items-center gap-1"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleSkillRemove(skill)}
                  className="text-red-600 font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      < Navbar />
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-100 p-6">
        <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
          <h2 className="text-2xl font-bold mb-6 text-center">
            Onboarding - Step {step + 1} of {steps.length}
          </h2>

          <label className="block mb-2 text-gray-700">{steps[step].label}</label>
          {steps[step].element}

          <div className="flex justify-between mt-6">
            {step > 0 && (
              <button
                onClick={handleBack}
                className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
              >
                Back
              </button>
            )}
            {step < steps.length - 1 ? (
              <button
                onClick={handleNext}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 ml-auto"
                disabled={
                  step === 0 && !formData.firstName ||
                  step === 1 && !formData.lastName ||
                  step === 2 && !formData.currentPosition
                }
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 ml-auto"
                disabled={(formData.skills || []).length === 0}
              >
                Finish
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
