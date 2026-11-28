(() => {
    if (window.__jobAgentListenerAttached) return;
    window.__jobAgentListenerAttached = true;

    function setNativeValue(element, value) {
        const proto = element.tagName === "TEXTAREA"
            ? window.HTMLTextAreaElement.prototype
            : window.HTMLInputElement.prototype;
        const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
        if (descriptor && descriptor.set) {
            descriptor.set.call(element, value);
        } else {
            element.value = value;
        }
        element.dispatchEvent(new Event("input", { bubbles: true }));
        element.dispatchEvent(new Event("change", { bubbles: true }));
        element.style.outline = "2px solid #10b981";
    }

    function getFieldHint(el) {
        const parts = [
            el.name,
            el.id,
            el.placeholder,
            el.getAttribute("aria-label"),
            el.getAttribute("autocomplete")
        ];

        if (el.id) {
            const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
            if (label) parts.push(label.innerText);
        }
        const parentLabel = el.closest("label");
        if (parentLabel) parts.push(parentLabel.innerText);

        return parts.filter(Boolean).join(" ").toLowerCase();
    }

    function resolveValue(hint, payload) {
        const fullName = (payload.fullName || "").trim();
        const nameParts = fullName.split(/\s+/);
        const firstName = nameParts[0] || "";
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

        if (hint.includes("first_name") || hint.includes("first name") || hint.includes("fname")) return firstName;
        if (hint.includes("last_name") || hint.includes("last name") || hint.includes("lname") || hint.includes("surname")) return lastName;
        if (hint.includes("name") && !hint.includes("company") && !hint.includes("user")) return fullName;
        if (hint.includes("email")) return payload.email || "";
        if (hint.includes("phone") || hint.includes("mobile") || hint.includes("tel")) return payload.phone || "";
        if (hint.includes("linkedin")) return payload.linkedinUrl || "";
        if (hint.includes("github") || hint.includes("git")) return payload.githubUrl || "";
        if (hint.includes("city") || hint.includes("location") || hint.includes("address")) return payload.city || "";
        if (hint.includes("education") || hint.includes("degree") || hint.includes("qualification")) return payload.highestEducation || "";
        if (hint.includes("graduation") || hint.includes("passing year")) return payload.graduationYear ? String(payload.graduationYear) : "";
        if (hint.includes("experience") || hint.includes("years")) return payload.totalExperienceYears != null ? String(payload.totalExperienceYears) : "";
        if (hint.includes("skill")) return Array.isArray(payload.skills) ? payload.skills.join(", ") : "";

        return null;
    }

    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
        if (message.type !== "AUTOFILL_FORM" || !message.payload) return;

        const inputs = document.querySelectorAll("input, textarea");
        let filledCount = 0;

        inputs.forEach((el) => {
            const type = (el.type || "").toLowerCase();
            if (["hidden", "submit", "button", "file", "checkbox", "radio", "password"].includes(type)) {
                return;
            }
            if (el.disabled || el.readOnly || el.value.trim() !== "") {
                return; // Never overwrite fields you already filled manually
            }

            const hint = getFieldHint(el);
            const value = resolveValue(hint, message.payload);

            if (value) {
                setNativeValue(el, value);
                filledCount++;
            }
        });

        sendResponse({ filledCount });
    });
})();