import { Rule } from "eslint";
import { JSXElement } from "estree-jsx";
import { getAttribute, isReactIcon } from "./index";

/**
 * Returns whether a JSX element is an icon-only Button: it either has an
 * `icon` prop and no meaningful children, or its only meaningful child is a
 * single icon element. Whitespace and JSX comments don't count as content.
 */
export function isIconOnlyButton(
  context: Rule.RuleContext,
  node: JSXElement
): boolean {
  const meaningfulChildren = node.children.filter((child) => {
    if (child.type === "JSXText") {
      return child.value.trim() !== "";
    }
    if (child.type === "JSXExpressionContainer") {
      // Skip JSX comments ({/* ... */}) and empty expressions
      return child.expression.type !== "JSXEmptyExpression";
    }
    return true;
  });

  if (meaningfulChildren.length === 0) {
    return !!getAttribute(node.openingElement, "icon");
  }

  return (
    meaningfulChildren.length === 1 &&
    meaningfulChildren[0].type === "JSXElement" &&
    (isReactIcon(context, meaningfulChildren[0], [
      "@patternfly/react-icons",
      "@rh-felt/react-icons",
    ]) ??
      false)
  );
}
