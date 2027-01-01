import { toCsv } from "../utils/csv.js";

console.log(toCsv(["Name"], [["=1+1"], ["+91 98765"], ['say "hi", ok'], [-5], ["@SUM(A1)"]]));