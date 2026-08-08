import assert from "node:assert/strict";
import test from "node:test";
import { apiErrorMessage } from "../lib/api/errors";

test("422 validation details become readable modal text", () => {
  const error = {
    isAxiosError: true,
    response: {
      status: 422,
      data: {
        detail: [
          { loc: ["body", "title"], msg: "Field required", type: "missing" },
          { loc: ["body", "body"], msg: "String should have at least 2 characters", type: "string_too_short" },
        ],
      },
    },
  };

  assert.equal(apiErrorMessage(error), "title: Field required\nbody: String should have at least 2 characters");
});

test("custom backend validation errors and fallback messages stay readable", () => {
  const customError = {
    isAxiosError: true,
    response: { status: 422, data: { detail: "The content is not relevant enough to the community topic." } },
  };
  const malformedError = {
    isAxiosError: true,
    response: { status: 422, data: { detail: { reason: "unknown" } } },
  };

  assert.equal(apiErrorMessage(customError), "The content is not relevant enough to the community topic.");
  assert.equal(apiErrorMessage(malformedError, "Please review your submission."), "Please review your submission.");
});
