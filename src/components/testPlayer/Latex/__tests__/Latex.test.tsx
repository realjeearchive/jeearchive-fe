import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import Latex from "../Latex";

const SAMPLES = {
  "inline math": "The value of $x^2$ is shown here.",
  "block math": "Simplify: $$\\frac{a}{b}$$",
  matrix: "Consider \\begin{matrix} 1 & 0 \\\\ 0 & 1 \\end{matrix} as the identity.",
  "plain text comparison": "For all x<0, f(x) is negative.",
  "fill in the blank": "The capital of France is \\_\\_\\_.",
};

describe("Latex", () => {
  it.each(Object.entries(SAMPLES))("renders %s consistently", (_name, content) => {
    const { container } = render(<Latex>{content}</Latex>);
    expect(container.innerHTML).toMatchSnapshot();
  });
});
