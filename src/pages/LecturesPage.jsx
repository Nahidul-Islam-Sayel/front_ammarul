export default function LecturesList() {
  const lectures = [
    {
      id: 1,
      title: "Building Intellectual Immunity",
      speaker: "Ammarul Hoque",
      description:
        "A lecture that discusses how to build intellectual immunity against doubts and ideological confusion in modern times.",
      image:
        "https://ahmadalsayed.net/_next/image?url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyYmnFz7YPXU%2Fmqdefault.jpg&w=384&q=75",
    },
    {
      id: 2,
      title: "The Crisis of Meaning",
      speaker: "Ammarul Hoque",
      description:
        "An in-depth lecture addressing the modern crisis of meaning and how Islam provides a coherent worldview.",
      image:
        "https://ahmadalsayed.net/_next/image?url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyYmnFz7YPXU%2Fmqdefault.jpg&w=384&q=75",
    },
    {
      id: 3,
      title: "Methodology of Reform",
      speaker: "Ammarul Hoque",
      description:
        "This lecture explains the foundations of a sound reform methodology rooted in Islamic principles.",
      image:
        "https://ahmadalsayed.net/_next/image?url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FyYmnFz7YPXU%2Fmqdefault.jpg&w=384&q=75",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-10 mt-8">
      {/* HEADER */}
      <div className="flex justify-center mb-10">
        <img
          src="https://ahmadalsayed.net/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Flectures.7d413dd4.png&w=384&q=75"
          alt="Lectures"
          className="w-[220px] sm:w-auto"
        />
      </div>

      {/* LECTURE CARDS */}
      <div className="max-w-6xl mx-auto px-4 flex flex-col gap-8">
        {lectures.map((lecture) => (
          <div
            key={lecture.id}
            className="
              w-full
              bg-white
              rounded-xl
              shadow-xl
              flex flex-col-reverse sm:flex-row
              p-4 sm:p-6
              min-h-[440px] sm:min-h-[280px]
            "
          >
            {/* TEXT */}
            <div className="text-right flex-1 overflow-hidden">
              <h2 className="text-sm sm:text-2xl font-bold text-gray-800">
                {lecture.title}
              </h2>

              <p className="text-[10px] sm:text-sm text-gray-500 mt-1">
                Lecturer: {lecture.speaker}
              </p>

              <p
                className="
                  mt-3 sm:mt-6
                  text-xs sm:text-lg
                  text-gray-700
                  leading-relaxed
                  line-clamp-4 sm:line-clamp-5 lg:line-clamp-none
                "
              >
                {lecture.description}
              </p>

              <a
                href="#"
                className="inline-block mt-4 sm:mt-6 text-xs sm:text-base text-green-600 font-medium hover:text-green-700"
              >
                WATCH LECTURE →
              </a>
            </div>

            {/* IMAGE */}
            <div className="w-full sm:w-[200px] h-[210px] sm:h-[220px] mb-4 sm:mb-0 sm:ml-6 flex-shrink-0">
              <img
                src={lecture.image}
                alt={lecture.title}
                className="w-full h-full object-cover rounded-lg border"
              />
            </div>
          </div>
        ))}
      </div>

      {/* VIEW ALL */}
      <div className="flex justify-center mt-12">
        <button className="bg-green-600 text-white px-6 sm:px-8 py-3 rounded-lg hover:bg-green-700 text-sm sm:text-base">
          VIEW ALL LECTURES
        </button>
      </div>
    </div>
  );
}
