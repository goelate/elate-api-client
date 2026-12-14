import { describe, expect, expectTypeOf, it } from "vitest";
import { ElateApiError, ElateClient } from "../src";
import type {
  BlockerCreateRequest,
  BlockerUpdateRequest,
  ListBlockersParams,
  ListStepsParams,
  StepCreateRequest,
  StepUpdateRequest,
} from "../src";

describe("public exports", () => {
  it("exports the public client and error class", () => {
    expect(ElateClient).toBeTypeOf("function");
    expect(ElateApiError).toBeTypeOf("function");
  });

  it("exports blocker and step filter and mutation types", () => {
    expectTypeOf<
      Parameters<ElateClient["blockers"]["list"]>[0]
    >().toEqualTypeOf<ListBlockersParams>();
    expectTypeOf<
      Parameters<ElateClient["steps"]["list"]>[0]
    >().toEqualTypeOf<ListStepsParams>();
    expectTypeOf<
      BlockerCreateRequest["blocker"]["objective_id"]
    >().toEqualTypeOf<number>();
    expectTypeOf<
      StepCreateRequest["step"]["objective_id"]
    >().toEqualTypeOf<number>();
    expectTypeOf<BlockerUpdateRequest["blocker"]["tactic_id"]>().toEqualTypeOf<
      number | null | undefined
    >();
    expectTypeOf<StepUpdateRequest["step"]["tactic_id"]>().toEqualTypeOf<
      number | null | undefined
    >();
  });
});
