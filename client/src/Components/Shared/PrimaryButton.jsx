import React from 'react';
import { FaArrowRight } from "react-icons/fa";

const PrimaryButton = () => {
  return (
    <div className="flex items-center group">
      {/* Button */}
      <button className="bg-[#443627] h-[40px] text-white px-4 py-2">
        Get Started
      </button>
      
      {/* Icon */}
      <FaArrowRight className="inline-block group-hover:translate-x-2 transition-all duration-200 p-2 text-base h-[40px] w-[40px] bg-amber-950 text-white" />


    </div>
  );
};

export default PrimaryButton;
