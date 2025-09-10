// src/lessons/index.ts
import Algebra from "./algebra-basics.mdx";
import VariableExpressions from "./variables-and-expressions.mdx";
import GeneralProgramming from "./Introduction.mdx";
import PythonOperators from "./Installing_Python.mdx";
import Variables_Data_Types from "./Variables_Data_Types.mdx";
export const MDXComponentsMap: Record<string, any> = {
  "algebra-basics": Algebra,
  "variables-and-expressions":VariableExpressions,
  "Introduction":GeneralProgramming,
    "Installing_Python":PythonOperators,
    "Variables_Data_Types":Variables_Data_Types
 
};
