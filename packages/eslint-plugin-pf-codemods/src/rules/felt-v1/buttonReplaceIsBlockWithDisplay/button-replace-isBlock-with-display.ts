import { Rule } from "eslint";
import { JSXAttribute, JSXElement, MemberExpression } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureEnumImports,
} from "../../helpers";

const message =
  "isBlock prop for Button has been deprecated. Use display={ButtonDisplay.block} instead.";
const conflictMessage =
  "isBlock maps to display={ButtonDisplay.block}, which conflicts with another prop on this Button that maps to display={ButtonDisplay.inline}. Migrate this Button manually.";

// https://github.com/patternfly/patternfly-react/pull/12743
module.exports = {
  meta: { fixable: "code" },
  create: function (context: Rule.RuleContext) {
    const packageName = "@rh-felt/react-core";
    const { imports } = getFromPackage(context, packageName);
    const buttonImport = imports.find(
      (specifier) => specifier.imported.name === "Button"
    );

    if (!buttonImport) {
      return {};
    }

    // When the enum is imported under an alias, emit the alias' local name.
    const displayImport = imports.find(
      (specifier) => specifier.imported.name === "ButtonDisplay"
    );
    const buttonDisplayName = displayImport?.local.name ?? "ButtonDisplay";

    let needsDisplayEnum = false;
    let displayEnumReferenced = false;

    const resolvesToTrue = (attribute?: JSXAttribute) => {
      if (!attribute) {
        return false;
      }
      if (attribute.value === null) {
        return true;
      }
      const resolved = getAttributeValue(context, attribute.value);
      return resolved.type === "Literal" && resolved.value === true;
    };

    const removeAttribute = (attribute: JSXAttribute) => (
      fixer: Rule.RuleFixer
    ) => {
      const prevToken = context.sourceCode.getTokenBefore(attribute);
      const start = prevToken ? prevToken.range[1] : attribute.range![0];
      return fixer.removeRange([start, attribute.range![1]]);
    };

    return {
      MemberExpression(node: MemberExpression) {
        // A fix from another rule applied in an earlier --fix pass may have
        // introduced a reference while this rule's import fix was deferred
        // (insertions at the same import conflict per pass), so fall back to
        // scanning the AST for enum references as well.
        if (
          node.object.type === "Identifier" &&
          node.object.name === buttonDisplayName
        ) {
          displayEnumReferenced = true;
        }
      },
      JSXElement(node: JSXElement) {
        const opening = node.openingElement;
        if (
          opening.name.type !== "JSXIdentifier" ||
          opening.name.name !== buttonImport.local.name
        ) {
          return;
        }

        const isBlockProp = getAttribute(opening, "isBlock");
        if (!isBlockProp) {
          return;
        }

        // Resolve the boolean value: bare `isBlock` is true; `isBlock={true|false}`
        // resolves to the literal; anything non-static (e.g. a member expression)
        // is left for manual migration (report only, no fix).
        let boolValue: boolean | undefined;
        if (isBlockProp.value === null) {
          boolValue = true;
        } else {
          const resolved = getAttributeValue(context, isBlockProp.value);
          boolValue =
            resolved.type === "Literal" && typeof resolved.value === "boolean"
              ? resolved.value
              : undefined;
        }

        if (boolValue === undefined) {
          // Non-static value — report only.
          context.report({ node, message });
          return;
        }

        const displayAlreadySet = getAttribute(opening, "display");

        if (boolValue === false || displayAlreadySet) {
          // No display value is needed from this prop — remove it.
          context.report({
            node,
            message,
            fix: removeAttribute(isBlockProp),
          });
          return;
        }

        // variant="link" (rewritten by button-replace-plain-link-variant) and
        // isInline (rewritten by button-replace-isInline-with-display) both
        // map to display={ButtonDisplay.inline}; if either will fire on this
        // element the values conflict, so leave the props for manual
        // migration.
        const variantProp = getAttribute(opening, "variant");
        const variantResolved = variantProp
          ? getAttributeValue(context, variantProp.value)
          : undefined;
        const variantIsPlainLink =
          variantResolved?.type === "string" && variantResolved.value === "link";
        const plainLinkRuleWillFire =
          variantIsPlainLink &&
          !getAttribute(opening, "component") &&
          !getAttribute(opening, "href");
        const isInlineProp = getAttribute(opening, "isInline");

        if (plainLinkRuleWillFire || resolvesToTrue(isInlineProp)) {
          context.report({ node, message: conflictMessage });
          return;
        }

        needsDisplayEnum = true;
        context.report({
          node,
          message,
          fix(fixer) {
            return fixer.replaceText(
              isBlockProp,
              `display={${buttonDisplayName}.block}`
            );
          },
        });
      },
      "Program:exit"() {
        if (!needsDisplayEnum && !displayEnumReferenced) {
          return;
        }
        ensureEnumImports(context, buttonImport, packageName, [
          "ButtonDisplay",
        ]);
      },
    };
  },
};
