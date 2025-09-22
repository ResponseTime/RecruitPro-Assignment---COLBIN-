import Navbar from "../components/Navbar";

const Landing = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <main className="flex flex-col items-center justify-center py-20 px-6">
        <h2 className="text-4xl font-bold mb-6 text-gray-800">
          Welcome to RecruitPro 🚀
        </h2>
        <p className="text-lg text-gray-600 max-w-xl text-center">
          A simple recruitment platform where you can register, login, complete
          onboarding, and manage your profile.
        </p>
      </main>
    </div>
  );
};

export default Landing;
