import { GraduationCap, Target, Users, Award } from 'lucide-react';

export default function About() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">About Rankora</h1>

        <div className="prose max-w-none">
          <p className="text-gray-600 text-lg mb-6">
            Rankora is an innovative EMCET rank prediction platform designed to help students make informed decisions
            about their engineering college admissions. We analyze historical data, current trends, and admission patterns
            to provide accurate predictions.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="bg-blue-600 rounded-full p-3">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold ml-3 text-gray-800">Our Mission</h3>
              </div>
              <p className="text-gray-600">
                To empower students with data-driven insights for making the best college and branch choices
                based on their EMCET ranks.
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="bg-green-600 rounded-full p-3">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold ml-3 text-gray-800">Our Vision</h3>
              </div>
              <p className="text-gray-600">
                To become the most trusted and accurate rank prediction platform for engineering aspirants
                across India.
              </p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="bg-orange-600 rounded-full p-3">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold ml-3 text-gray-800">Who We Serve</h3>
              </div>
              <p className="text-gray-600">
                Students appearing for EMCET exams, their parents, and educational counselors seeking
                reliable admission predictions.
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <div className="bg-purple-600 rounded-full p-3">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold ml-3 text-gray-800">Our Accuracy</h3>
              </div>
              <p className="text-gray-600">
                95%+ prediction accuracy based on historical admission data from over 500+ engineering
                colleges.
              </p>
            </div>
          </div>

          <div className="mt-8 bg-gradient-to-r from-blue-600 to-teal-500 rounded-lg p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">Why Choose Rankora?</h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <span className="bg-white bg-opacity-20 rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5">✓</span>
                <span>Advanced algorithms analyzing years of admission data</span>
              </li>
              <li className="flex items-start">
                <span className="bg-white bg-opacity-20 rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5">✓</span>
                <span>Real-time updates on seat availability and cutoffs</span>
              </li>
              <li className="flex items-start">
                <span className="bg-white bg-opacity-20 rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5">✓</span>
                <span>Category-wise and gender-wise predictions</span>
              </li>
              <li className="flex items-start">
                <span className="bg-white bg-opacity-20 rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5">✓</span>
                <span>Easy-to-understand visual representations of your chances</span>
              </li>
              <li className="flex items-start">
                <span className="bg-white bg-opacity-20 rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5">✓</span>
                <span>Personalized query support from our team</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
