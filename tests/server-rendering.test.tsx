// @vitest-environment node

import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { doMod, getMod, registerThunk, useThunk } from "../src";
import * as ModChild from "./child";
import { resetThunkModuleMap } from "./utils";

const Counter = ({ id }: { id: string }) => {
  const [state] = useThunk<ModChild.State, typeof ModChild>(ModChild, id);
  return <span>{state.count}</span>;
};

it("renders the current server snapshot for each ID without subscribing", () => {
  resetThunkModuleMap();
  registerThunk(ModChild);

  expect(renderToString(<Counter id="first" />)).toBe("<span>0</span>");

  const doChild = doMod<ModChild.State, typeof ModChild>(ModChild.name);
  doChild.upsert("second", { count: 7 });
  doChild.update("first", { count: 3 });

  expect(renderToString(<Counter id="second" />)).toBe("<span>7</span>");
  expect(renderToString(<Counter id="first" />)).toBe("<span>3</span>");

  const { subscribes } = getMod<ModChild.State>(ModChild.name);
  expect(subscribes.first.listeners).toHaveLength(0);
  expect(subscribes.second.listeners).toHaveLength(0);
});
