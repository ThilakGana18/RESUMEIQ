import { courseMap } from "../utils/courseDatabase";

export default function CoursesSection({ missingSkills }) {
  const recommendedCourses = missingSkills
    .filter(skill => courseMap[skill])
    .map(skill => courseMap[skill]);

  if (recommendedCourses.length === 0) return null;

  return (
    <div className="mt-10">
      <h2 className="text-2xl mb-4">Recommended Courses</h2>

      <div className="grid grid-cols-3 gap-4">
        {recommendedCourses.map((course, index) => (
          <a
            key={index}
            href={course.link}
            target="_blank"
            rel="noopener noreferrer"
            className="border p-4 rounded shadow hover:shadow-lg"
          >
            <img src={course.image} alt="" className="mb-2" />
            <h3 className="font-bold">{course.title}</h3>
          </a>
        ))}
      </div>
    </div>
  );
}