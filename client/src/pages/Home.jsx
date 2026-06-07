import { useNavigate } from "react-router-dom";

export default function Home() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6">
          Placement<span className="text-blue-600">360</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Predict Your Placement Chances
        </p>
        <p className="text-lg text-gray-500 mb-10">
          Get instant insights based on your profile
        </p>
        <button
          onClick={() => nav("/predict")}
          className="bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
        >
          Start Prediction
        </button>
      </div>
    </div>
  );
}
