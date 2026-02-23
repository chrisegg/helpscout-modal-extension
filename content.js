(() => {
    const MODAL_ID = "customTxtModal";
    const MODAL_MAX_HEIGHT = "80vh";
    const MODAL_WIDTH = "90%";
    const MODAL_MAX_WIDTH = "800px";
    const HEADER_TITLE = "File Preview";

    const DARK_THEME = {
        modalContent: { bg: "#000", text: "#fff" },
        header: { bg: "#fff", text: "#000" },
        contentContainer: { bg: "#000", text: "#fff" },
        button: { border: "1px solid #000", color: "#000", background: "transparent" },
        colorScheme: "dark",
        linkColor: "#4CA9FF",
    };
    const LIGHT_THEME = {
        modalContent: { bg: "#fff", text: "#000" },
        header: { bg: "#f9fafa", text: "#1d2b36" },
        contentContainer: { bg: "#fff", text: "#000" },
        button: { border: "1px solid #405261", color: "#405261", background: "transparent" },
        colorScheme: "light",
        linkColor: "#304ddb",
    };

    // Function to escape HTML characters
    const escapeHtml = (text) => {
        const div = document.createElement("div");
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    };

    // Function to make URLs clickable in text
    const makeLinksClickable = (text, linkColor = "#4CA9FF") => {
        const urlRegex = /(https?:\/\/[^\s\[\]()<>]+(?:\.[^\s\[\]()<>]+)+[^\s\[\]()<>]*)/g;
        return text.replace(urlRegex, (url) => `<a href="${url}" target="_blank" style="color: ${linkColor};">${url}</a>`);
    };

    // Function to pretty print JSON
    const prettyPrintJson = (json) => {
        try {
            const parsedJson = JSON.parse(json);
            return escapeHtml(JSON.stringify(parsedJson, null, 2));
        } catch {
            console.error("Invalid JSON");
            return escapeHtml(json);
        }
    };

    // Function to format CSV for better readability
    const formatCsv = (csv) => {
        return csv
            .split("\n")
            .map(row => row.split(",").join(" | "))
            .join("\n");
    };

    // Utility function to set styles (useImportant to override host page CSS)
    const setStyles = (element, styles, useImportant = false) => {
        if (useImportant) {
            Object.entries(styles).forEach(([key, value]) => {
                const cssProp = key.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '');
                element.style.setProperty(cssProp, value, 'important');
            });
        } else {
            Object.assign(element.style, styles);
        }
    };

    // Function to create a button with common styles
    const createButton = (text, onClick, buttonStyle) => {
        const style = buttonStyle || DARK_THEME.button;
        const button = document.createElement("button");
        button.textContent = text;
        setStyles(button, {
            padding: "6px 12px",
            fontSize: "14px",
            cursor: "pointer",
        });
        setStyles(button, {
            border: style.border,
            color: style.color,
            background: style.background,
            borderRadius: "4px",
        }, true);
        button.onclick = onClick;
        return button;
    };

    // Function to create and show the custom modal
    const createModal = (content, downloadUrl, originalFilename, isDarkMode = true) => {
        const theme = isDarkMode ? DARK_THEME : LIGHT_THEME;
        const isJson = content.trim().startsWith("{") && content.trim().endsWith("}");
        const isCsv = originalFilename.endsWith(".csv");

        const originalContent = content;
        const displayContent = isJson
            ? prettyPrintJson(content)
            : isCsv
            ? formatCsv(content)
            : makeLinksClickable(escapeHtml(content), theme.linkColor);

        // Remove existing modal if present
        const existingModal = document.getElementById(MODAL_ID);
        if (existingModal) existingModal.remove();

        // Modal container
        const modal = document.createElement("div");
        modal.id = MODAL_ID;
        setStyles(modal, {
            position: "fixed",
            top: "0",
            left: "0",
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: "5000",
            fontFamily: "Arial, sans-serif",
        });
        modal.style.colorScheme = theme.colorScheme;

        // Click outside to close
        modal.addEventListener("click", (e) => {
            if (e.target === modal) modal.remove();
        });

        // Modal content box
        const modalContent = document.createElement("div");
        setStyles(modalContent, {
            width: MODAL_WIDTH,
            maxWidth: MODAL_MAX_WIDTH,
            borderRadius: "8px",
            boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            maxHeight: MODAL_MAX_HEIGHT,
            overflow: "hidden",
        });
        setStyles(modalContent, {
            backgroundColor: theme.modalContent.bg,
            color: theme.modalContent.text,
        }, true);

        // Modal header
        const header = document.createElement("div");
        setStyles(header, {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 20px",
            borderTopLeftRadius: "8px",
            borderTopRightRadius: "8px",
        });
        setStyles(header, {
            backgroundColor: theme.header.bg,
            color: theme.header.text,
        }, true);

        const title = document.createElement("h2");
        title.textContent = `${HEADER_TITLE} - ${originalFilename}`;
        title.style.fontSize = "16px";
        title.style.margin = "0";
        header.appendChild(title);

        // Button container
        const buttonContainer = document.createElement("div");
        setStyles(buttonContainer, {
            display: "flex",
            gap: "10px",
        });

        // Copy button
        const copyButton = createButton("Copy", () => {
            navigator.clipboard.writeText(originalContent).then(() => {
                highlightButton(copyButton);
            }).catch(err => {
                console.error("Error copying text: ", err);
            });
        }, theme.button);

        // Download button
        const downloadButton = createButton("Download", () => {
            highlightButton(downloadButton);
            fetch(downloadUrl)
                .then(response => {
                    if (!response.ok) throw new Error("Network response was not ok");
                    return response.blob();
                })
                .then(blob => {
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = originalFilename;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                })
                .catch(error => console.error("Error fetching the file:", error));
        }, theme.button);

        // Append buttons to header
        buttonContainer.appendChild(copyButton);
        buttonContainer.appendChild(downloadButton);
        header.appendChild(buttonContainer);

        const contentContainer = document.createElement("pre");
        setStyles(contentContainer, {
            overflowY: "auto",
            flex: "1",
            padding: "20px",
            whiteSpace: "pre-wrap",
            wordWrap: "break-word",
            fontSize: "14px",
        });
        setStyles(contentContainer, {
            color: theme.contentContainer.text,
            backgroundColor: theme.contentContainer.bg,
        }, true);
        contentContainer.innerHTML = displayContent;

        modalContent.appendChild(header);
        modalContent.appendChild(contentContainer);
        modal.appendChild(modalContent);
        document.body.appendChild(modal);

        const escCloseHandler = (e) => {
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                modal.remove();
                document.removeEventListener("keydown", escCloseHandler);
            }
        };

        document.addEventListener("keydown", escCloseHandler, { capture: true });
    };

    // Function to highlight button temporarily using outline
    const highlightButton = (button) => {
        button.style.outline = "2px solid blue";
        setTimeout(() => {
            button.style.outline = "none";
        }, 2000);
    };

(() => {
        console.log("Script initialized and listening for reply button clicks.");
    
        let isReplyBoxExpandEnabled = false;
    
        // Function to expand the reply box
        const expandReplyBox = () => {
            const expandButton = document.querySelector('[data-testid="expand-button"]');
            if (expandButton) {
                console.log("Expand button found. Clicking to expand reply box.");
                expandButton.click();
            } else {
                console.warn("Expand button for reply box not found.");
            }
        };
    
        // Add listener for the Reply button click
        const initializeReplyButtonListener = () => {
            document.addEventListener("click", (event) => {
                if (!isReplyBoxExpandEnabled) return;
    
                const replyButton = event.target.closest("button[data-testid='reply-button']");
                if (replyButton) {
                    console.log("Reply button clicked.");
                    setTimeout(() => {
                        expandReplyBox(); // Attempt to expand the reply box
                    }, 200); // Slight delay to ensure DOM is updated
                }
            });
        };
    
        // Listen for storage changes to toggle the feature in real-time
        chrome.storage.onChanged.addListener((changes) => {
            if (changes.autoExpandReplyBox) {
                isReplyBoxExpandEnabled = changes.autoExpandReplyBox.newValue;
                console.log(
                    `Auto-Expand Reply Box feature is now ${
                        isReplyBoxExpandEnabled ? "enabled" : "disabled"
                    }.`
                );
            }
        });
    
        // Load initial user settings
        chrome.storage.sync.get({ autoExpandReplyBox: true }, (data) => {
            isReplyBoxExpandEnabled = data.autoExpandReplyBox;
            console.log(
                `Auto-Expand Reply Box feature is ${
                    isReplyBoxExpandEnabled ? "enabled" : "disabled"
                }.`
            );
    
            // Initialize listener
            initializeReplyButtonListener();
        });
    })();
    
    
    // Intercept clicks on file links and fetch content
    document.addEventListener("click", (event) => {
        const anchor = event.target.closest("a");
        if (anchor) {
            const href = anchor.getAttribute("href");
            const originalFilename = anchor.getAttribute("title");

            // Ensure only .txt, .json, and .csv files open in modal
            if (originalFilename && (
                originalFilename.endsWith(".txt") || 
                originalFilename.endsWith(".json") || 
                originalFilename.endsWith(".csv"))) {
                event.preventDefault();
                const fullDownloadUrl = window.location.origin + href;

                chrome.storage.sync.get({ modalDarkMode: true }, (data) => {
                    fetch(fullDownloadUrl)
                        .then(response => {
                            if (!response.ok) throw new Error("Network response was not ok");
                            return response.text().then(content => ({
                                content,
                                originalFilename,
                            }));
                        })
                        .then(({ content, originalFilename }) => {
                            createModal(content, fullDownloadUrl, originalFilename, data.modalDarkMode);
                        })
                        .catch(error => console.error("Error fetching the file:", error));
                });
            }
        }
    });
})();
