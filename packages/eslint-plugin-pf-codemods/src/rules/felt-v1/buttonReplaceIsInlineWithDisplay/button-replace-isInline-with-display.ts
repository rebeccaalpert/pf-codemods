import { Rule } from "eslint";
import { JSXAttribute, JSXElement, MemberExpression } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureEnumImports,
} from "../../helpers";

const message =
  "isInline prop is no longer supported on Button. Use display={ButtonDisplay.inline} instead.";
const conflictMessage =
  'isInline maps to display={ButtonDisplay.inline}, which conflicts with the isBlock prop (display={ButtonDisplay.block}) on this Button. Migrate this Button manually.';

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

        const isInlineProp = getAttribute(opening, "isInline");
        if (!isInlineProp) {
          return;
        }

        // Resolve the boolean value: bare `isInline` is true; `isInline={true|false}`
        // resolves to the literal; anything non-static (e.g. a member expression)
        // is left for manual migration (report only, no fix).
        let boolValue: boolean | undefined;
        if (isInlineProp.value === null) {
          boolValue = true;
        } else {
          const resolved = getAttributeValue(context, isInlineProp.value);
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
            fix: removeAttribute(isInlineProp),
          });
          return;
        }

        // button-replace-isBlock-with-display also writes display; if it will
        // fire on this element the values conflict, so leave both for manual
        // migration.
        const isBlockProp = getAttribute(opening, "isBlock");
        if (resolvesToTrue(isBlockProp)) {
          context.report({ node, message: conflictMessage });
          return;
        }

        // button-replace-plain-link-variant rewrites variant="link" to
        // display={ButtonDisplay.inline} as well; when it will fire on this
        // element, let it write display and just remove isInline.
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

        if (plainLinkRuleWillFire) {
          context.report({
            node,
            message,
            fix: removeAttribute(isInlineProp),
          });
          return;
        }

        needsDisplayEnum = true;
        context.report({
          node,
          message,
          fix(fixer) {
            return fixer.replaceText(
              isInlineProp,
              `display={${buttonDisplayName}.inline}`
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
