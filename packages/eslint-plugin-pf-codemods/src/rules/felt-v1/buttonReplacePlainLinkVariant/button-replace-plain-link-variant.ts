import { Rule } from "eslint";
import { JSXAttribute, JSXElement, MemberExpression } from "estree-jsx";
import {
  getFromPackage,
  getAttribute,
  getAttributeValue,
  ensureEnumImports,
} from "../../helpers";

const plainMessage =
  'The "plain" variant is now "ghost" on Button. Use variant={ButtonVariant.ghost}.';
const linkMessage =
  'The "link" variant is now expressed with display={ButtonDisplay.inline} on Button.';
const linkConflictMessage =
  'The "link" variant maps to display={ButtonDisplay.inline}, which conflicts with the isBlock prop (display={ButtonDisplay.block}) on this Button. Migrate this Button manually.';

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

    // When an enum is imported under an alias, emit the alias' local name.
    const variantEnumImport = imports.find(
      (specifier) => specifier.imported.name === "ButtonVariant"
    );
    const buttonVariantName = variantEnumImport?.local.name ?? "ButtonVariant";
    const displayImport = imports.find(
      (specifier) => specifier.imported.name === "ButtonDisplay"
    );
    const buttonDisplayName = displayImport?.local.name ?? "ButtonDisplay";

    const neededImports = new Set<string>();
    let variantEnumReferenced = false;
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
          node.object.name === buttonVariantName
        ) {
          variantEnumReferenced = true;
        }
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

        const variantProp = getAttribute(opening, "variant");
        if (!variantProp) {
          return;
        }

        const resolved = getAttributeValue(context, variantProp.value);
        if (resolved.type !== "string") {
          return;
        }

        if (resolved.value === "plain") {
          neededImports.add("ButtonVariant");
          context.report({
            node,
            message: plainMessage,
            fix: (fixer) =>
              fixer.replaceText(
                variantProp,
                `variant={${buttonVariantName}.ghost}`
              ),
          });
        } else if (resolved.value === "link") {
          // Only rewrite when the button is not already an anchor; those are
          // flagged by button-warn-link-and-anchor-unsupported.
          if (getAttribute(opening, "component") || getAttribute(opening, "href")) {
            return;
          }
          const displayAlreadySet = getAttribute(opening, "display");
          if (displayAlreadySet) {
            // The author's display value wins — just remove the variant.
            context.report({
              node,
              message: linkMessage,
              fix: removeAttribute(variantProp),
            });
            return;
          }

          // button-replace-isBlock-with-display also writes display; if it
          // will fire on this element the values conflict, so leave both
          // props for manual migration. (An isInline sibling maps to the
          // same display value and is removed by its own rule.)
          const isBlockProp = getAttribute(opening, "isBlock");
          if (resolvesToTrue(isBlockProp)) {
            context.report({ node, message: linkConflictMessage });
            return;
          }

          neededImports.add("ButtonDisplay");
          context.report({
            node,
            message: linkMessage,
            fix(fixer) {
              return fixer.replaceText(
                variantProp,
                `display={${buttonDisplayName}.inline}`
              );
            },
          });
        }
      },
      "Program:exit"() {
        if (variantEnumReferenced) {
          neededImports.add("ButtonVariant");
        }
        if (displayEnumReferenced) {
          neededImports.add("ButtonDisplay");
        }
        if (neededImports.size === 0) {
          return;
        }
        ensureEnumImports(context, buttonImport, packageName, [
          ...neededImports,
        ]);
      },
    };
  },
};
