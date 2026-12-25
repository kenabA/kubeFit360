import { z } from "zod";

// Shown when a field is left empty and the schema has no message of its own
z.config({
  customError: (issue) =>
    issue.input === undefined ? "This field is required" : undefined,
});
