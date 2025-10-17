import React from "react";

interface TitleHeaderProps {
  title: string;
  subtitle?: string;
}

const TitleHeader: React.FC<TitleHeaderProps> = ({ title, subtitle }) => {
  return (
    <div className=" rounded-lg p-1 mb-2  ">
      <div className="flex flex-col gap-2 ">
        {/* Main content */}
        <div className="flex justify-between items-center flex-wrap">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold text-gray-800 ">{title}</h1>
            {subtitle && <p className="text-sm text-gray-500 ">{subtitle}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TitleHeader;
