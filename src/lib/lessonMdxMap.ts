import Installing_Python from "@/content/lessons/programming/Installing_Python.mdx";
import Introduction from "@/content/lessons/programming/Introduction.mdx";
import Variables_Data_Types from "@/content/lessons/programming/Variables_Data_Types.mdx";
import GradeCalculator from "@/content/lessons/programming/build-a-grade-calculator.mdx";
import LibraryLoan from "@/content/lessons/programming/library-loan-decisions.mdx";
import PythonLoopsVideo from "@/content/lessons/programming/python-loops-video.mdx";
import Lesson_programming_Introduction from "@/content/lessons/programming/Introduction.mdx";
import Lesson_math_new_article from "@/content/lessons/math/new-article.mdx";
import Lesson_cloud_new_article from "@/content/lessons/cloud/new-article.mdx";
import Lesson_math_control_structures from "@/content/lessons/math/control-structures.mdx";
import DataAnalysisSurveyChart from "@/content/lessons/data-analysis/survey-data-to-chart.mdx";
import type { ComponentType } from "react";

import AlgebraBasics from "@/content/lessons/math/algebra-basics.mdx";
import AdditionExample from "@/content/lessons/math/addition-example.mdx";
import VariablesExpressions from "@/content/lessons/math/variables-and-expressions.mdx";
import LoopsInAlgebra from "@/content/lessons/math/loops-in-algebra.mdx";
import FunctionsAndGraphs from "@/content/lessons/math/functions-and-graphs.mdx";
import SolvingEquations from "@/content/lessons/math/solving-equations.mdx";

export const lessonMdxMap: Record<string, ComponentType> = {
  "programming/Installing_Python": Installing_Python,
  "programming/Introduction": Lesson_programming_Introduction,
  "programming/Variables_Data_Types": Variables_Data_Types,
  "Python/Installing_Python": Installing_Python,
  "Python/Introduction": Introduction,
  "Python/Variables_Data_Types": Variables_Data_Types,
  "Python/build-a-grade-calculator": GradeCalculator,
  "Python/library-loan-decisions": LibraryLoan,
  "Python/python-loops-video": PythonLoopsVideo,

  "math/algebra-basics": AlgebraBasics,
  "math/addition-example": AdditionExample,
  "math/variables-and-expressions": VariablesExpressions,
  "math/control-structures": Lesson_math_control_structures,
  "math/loops-in-algebra": LoopsInAlgebra,
  "math/functions-and-graphs": FunctionsAndGraphs,
  "math/solving-equations": SolvingEquations,
  "math/new-article": Lesson_math_new_article,
  "cloud/new-article": Lesson_cloud_new_article,
  "data-analysis/survey-data-to-chart": DataAnalysisSurveyChart,
};
