sap.ui.define([
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/m/BusyDialog",
    "sap/ui/model/json/JSONModel"
], function (Fragment, MessageBox, BusyDialog, JSONModel) {
    "use strict";

    return {

        initializeModel: function (view, modelName, dataObject) {

            if (dataObject && Array.isArray(dataObject.messages)) {

                dataObject.messages.unshift({
                    PROMPTID: "",
                    PROMPT_TEMPLATE: ""
                });
            } else {
                console.error("initializeModel: 'messages' must be an array inside the data object.");
                return;
            }

            var oModel = new sap.ui.model.json.JSONModel(dataObject);
            view.setModel(oModel, modelName);
        },
        initializePromptModels: function (view, modelName, dataArray) {
            dataArray.unshift({
                key: "Select Prompt",
                text: "Select Prompt"
            });
            var oModel = new sap.ui.model.json.JSONModel();
            oModel.setData(dataArray);
            view.setModel(oModel, modelName);
        },
        getSystemMessage: function (oView, sId) {
            
        },
        getApiUrl: function (apiModelName,aiKey, sApiUrl) {
           // let baseUrl = sUrl[urlKey];
            if (apiModelName === "anthropic--claude-3.5-sonnet" || apiModelName === "anthropic--claude-3-haiku" || apiModelName === "anthropic--claude-3-sonnet" || apiModelName === "anthropic--claude-3-opus" || apiModelName === "anthropic--claude-4-sonnet") {
                return `/deployments/${aiKey}/invoke`;
            } else if (apiModelName === "mistralai--mistral-large-instruct") {
                return `/deployments/${aiKey}/chat/completions`;
            }
            else if (apiModelName === "amazon--nova-pro") {

                return `/deployments/${aiKey}/converse-stream`;
            }

            else {
                return `/deployments/${aiKey}/chat/completions?api-version=${sApiUrl}`;
            }
        },
         createPayloadBasedOnModel: function (apiModelName, aMessages, oViewModel, controllerContext) {
            var stop = null;
            var isPopupOpen = oViewModel.getProperty("/isParamPopupOpen");
            var isPopupEdited = oViewModel.getProperty("/isParamPopupEdited");
            var payload;

            if (isPopupOpen && isPopupEdited) {
                var { system, messages: cleanedMessages } = this.sanitizePayloadMessages(aMessages);
                if (apiModelName === "anthropic--claude-3.5-sonnet") {
                    payload = this._createAnthropicPayload(cleanedMessages, system,oViewModel);
                } else if (apiModelName === "gpt-5" || apiModelName === "gpt-5-mini" || apiModelName === "gpt-5-nano") {
                    payload = this._createGPTModelPayload(aMessages, false);
                }
                else if (apiModelName === "mistralai--mistral-large-instruct") {
                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    payload = this._createMistralPayload(aMessages, stop, false);
                } else if (apiModelName === "anthropic--claude-3-haiku" || apiModelName === "anthropic--claude-3-sonnet" || apiModelName === "anthropic--claude-3-opus" || apiModelName === "anthropic--claude-4-sonnet") {

                    payload = this._createBasicAnthropicPayload(cleanedMessages, system,oViewModel);
                } else if (apiModelName === "mistralai--mistral-small-instruct") {

                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    var payload = this._createMistralSmallPayload(aMessages, stop, false);
                } else if (apiModelName === "mistralai--mistral-medium-instruct") {

                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    var payload = this._createMistralMediumPayload(aMessages, stop, false);
                }
                else if (apiModelName === "amazon--nova-pro") {

                    var payload = this._createNovaProPayload(aMessages, stop, false);
                }
                else {
                    payload = this._createModelPayload(aMessages, stop, false);
                }
            } else {
                var { system, messages: cleanedMessages } = this.sanitizePayloadMessages(aMessages);
                if (apiModelName === "anthropic--claude-3.5-sonnet") {
                    payload = this._createAnthropicPayloadFromModel(cleanedMessages, system,oViewModel);
                } else if (apiModelName === "mistralai--mistral-large-instruct") {
                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    payload = this._createMistralPayloadFromModel(aMessages, stop, false);
                } else if (apiModelName === "anthropic--claude-3-haiku" || apiModelName === "anthropic--claude-3-sonnet" || apiModelName === "anthropic--claude-3-opus" || apiModelName === "anthropic--claude-4-sonnet") {

                    payload = this._createBasicAnthropicPayload(cleanedMessages, system,oViewModel);

                } else if (apiModelName === "gpt-5" || apiModelName === "gpt-5-mini" || apiModelName === "gpt-5-nano") {
                    payload = this._createGPTModelPayloadFromModel(aMessages, false);
                }
                else if (apiModelName === "mistralai--mistral-small-instruct") {

                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    var payload = this._createMistralSmallPayloadFromModel(aMessages, stop, false,oViewModel);
                } else if (apiModelName === "mistralai--mistral-medium-instruct") {

                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    var payload = this._createMistralMediumPayloadFromModel(aMessages, stop, false,oViewModel);
                }
                else if (apiModelName === "amazon--nova-pro") {
                    debugger
                    var payload = this._createNovaProPayloadFromModel(aMessages, stop, false,oViewModel);
                }
                else {
                    payload = this._createPayloadFromModel(aMessages, stop, false,oViewModel);
                }
            }
            return payload;
        },
        createPayloadBasedOnModelNonStream: function (apiModelName, aMessages, oViewModel, controllerContext) {
            var stop = null;
            var isPopupOpen = oViewModel.getProperty("/isParamPopupOpen");
            var isPopupEdited = oViewModel.getProperty("/isParamPopupEdited");
            var payload;

            if (isPopupOpen && isPopupEdited) {
                var { system, messages: cleanedMessages } = this.sanitizePayloadMessages(aMessages);
                if (apiModelName === "anthropic--claude-3.5-sonnet") {
                    payload = this._createAnthropicPayload(cleanedMessages, system,oViewModel);
                } else if (apiModelName === "gpt-5" || apiModelName === "gpt-5-mini" || apiModelName === "gpt-5-nano") {
                    payload = this._createGPTModelPayload(aMessages, true);
                }
                else if (apiModelName === "mistralai--mistral-large-instruct") {
                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    payload = this._createMistralPayload(aMessages, stop, true);
                } else if (apiModelName === "anthropic--claude-3-haiku" || apiModelName === "anthropic--claude-3-sonnet" || apiModelName === "anthropic--claude-3-opus" || apiModelName === "anthropic--claude-4-sonnet") {

                    payload = this._createBasicAnthropicPayload(cleanedMessages, system,oViewModel);
                } else if (apiModelName === "mistralai--mistral-small-instruct") {

                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    var payload = this._createMistralSmallPayload(aMessages, stop, true);
                } else if (apiModelName === "mistralai--mistral-medium-instruct") {

                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    var payload = this._createMistralMediumPayload(aMessages, stop, true);
                }
                else if (apiModelName === "amazon--nova-pro") {
debugger
                    var payload = this._createNovaProPayload(aMessages, stop, true);
                }
                else {
                    payload = this._createModelPayload(aMessages, stop, true);
                }
            } else {
                var { system, messages: cleanedMessages } = this.sanitizePayloadMessages(aMessages);
                if (apiModelName === "anthropic--claude-3.5-sonnet") {
                    payload = this._createAnthropicPayloadFromModel(cleanedMessages, system,oViewModel);
                } else if (apiModelName === "mistralai--mistral-large-instruct") {
                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    payload = this._createMistralPayloadFromModel(aMessages, stop, true,oViewModel);
                } else if (apiModelName === "anthropic--claude-3-haiku" || apiModelName === "anthropic--claude-3-sonnet" || apiModelName === "anthropic--claude-3-opus" || apiModelName === "anthropic--claude-4-sonnet") {

                    payload = this._createBasicAnthropicPayload(cleanedMessages, system,oViewModel);

                } else if (apiModelName === "gpt-5" || apiModelName === "gpt-5-mini" || apiModelName === "gpt-5-nano") {
                    payload = this._createGPTModelPayloadFromModel(aMessages, true);
                }
                else if (apiModelName === "mistralai--mistral-small-instruct") {

                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    var payload = this._createMistralSmallPayloadFromModel(aMessages, stop, true,oViewModel);
                } else if (apiModelName === "mistralai--mistral-medium-instruct") {

                    if (aMessages && aMessages.length > 0 && aMessages[0].role === "assistant") {
                        aMessages[0].role = "system";
                    }
                    var payload = this._createMistralMediumPayloadFromModel(aMessages, stop, true,oViewModel);
                }
                else if (apiModelName === "amazon--nova-pro") {

                    var payload = this._createNovaProPayloadFromModel(aMessages, stop, true,oViewModel);
                }
                else {
                    payload = this._createPayloadFromModel(aMessages, stop, true, oViewModel);
                }
            }
            return payload;
        },
         sanitizePayloadMessages: function (aMessages) {
                var systemPrompt = null;
                var sanitized = [];
                var lastRole = null;

                aMessages.forEach(function (msg) {
                    // Ensure msg.content is a string before using .trim()
                    const isStringContent = typeof msg.content === "string";

                    if (msg.role === "system") {
                        if (!systemPrompt && isStringContent && msg.content.trim() !== "") {
                            systemPrompt = msg.content.trim();
                        }
                        return;
                    }

                    if (!isStringContent || msg.content.trim() === "" || msg.role === lastRole) {
                        return;
                    }

                    sanitized.push(msg);
                    lastRole = msg.role;
                });

                return {
                    system: systemPrompt,
                    messages: sanitized
                };

            },

        //create payload based on stream and AI model
         _createPayloadFromModel: function (aMessages, stop, nonStream, oViewModel) {
                return {
                    messages: aMessages,
                    temperature: oViewModel.getProperty("/comnPopUpModelParamTemp"),
                    top_p: oViewModel.getProperty("/comnPopUpModelParamTopP"),
                    frequency_penalty: oViewModel.getProperty("/comnPopUpModelParamFreqP"),
                    presence_penalty: oViewModel.getProperty("/comnPopUpModelParamPresenceP"),
                    max_tokens: oViewModel.getProperty("/comnPopUpModelParamMaxLength"),
                    stop: stop,
                    stream: nonStream ? false : true

                };
            },
        _createNovaProPayloadFromModel: function (aMessages, stop, nonStream,oViewModel) {
                // Format messages for Nova Pro: convert 'system' to 'user' and wrap content
                const formattedMessages = aMessages.map(msg => {
                    const role = (msg.role === "system") ? "user" : msg.role;
                    return {
                        role: role,
                        content: [{ text: msg.content }]
                    };
                });

                return {
                    model: "amazon--nova-pro",
                    messages: formattedMessages,
                    inferenceConfig: {
                        temperature: oViewModel.getProperty("/comnPopUpModelParamTemp"),
                        topP: oViewModel.getProperty("/comnPopUpModelParamTopP"),
                        maxTokens: oViewModel.getProperty("/comnPopUpModelParamMaxLength")
                    },
                    stopSequences: Array.isArray(stop) ? stop : [],
                    stream: nonStream ? false : true
                };
            },
      _createMistralMediumPayloadFromModel: function (aMessages, stop, nonStream,oViewModel) {
            return {
                    model: "mistralai--mistral-medium-instruct",
                    messages: aMessages,
                    temperature: oViewModel.getProperty("/comnPopUpModelParamTemp"),
                    top_p: oViewModel.getProperty("/comnPopUpModelParamTopP"),
                    frequency_penalty: oViewModel.getProperty("/comnPopUpModelParamFreqP"),
                    presence_penalty: oViewModel.getProperty("/comnPopUpModelParamPresenceP"),
                    max_tokens: oViewModel.getProperty("/comnPopUpModelParamMaxLength"),
                    stop: stop,
                    stream: nonStream ? false : true
                };
            },
 _createMistralSmallPayloadFromModel: function (aMessages, stop, nonStream,oViewModel) {
                return {
                    model: "mistralai--mistral-small-instruct",
                    messages: aMessages,
                    temperature: oViewModel.getProperty("/comnPopUpModelParamTemp"),
                    top_p: oViewModel.getProperty("/comnPopUpModelParamTopP"),
                    frequency_penalty: oViewModel.getProperty("/comnPopUpModelParamFreqP"),
                    presence_penalty: oViewModel.getProperty("/comnPopUpModelParamPresenceP"),
                    max_tokens: oViewModel.getProperty("/comnPopUpModelParamMaxLength"),
                    stop: stop,
                    stream: nonStream ? false : true
                };
            },
   _createGPTModelPayloadFromModel: function (aMessages, nonStream) {           
                return {
                    messages: aMessages,
                    temperature: 1,
                    // max_completion_tokens: oViewModel.getProperty("/comnPopUpModelParamMaxLength"),
                    max_completion_tokens: 32000,
                    stop: null,
                    stream: nonStream ? false : true
                }
            },
      _createBasicAnthropicPayload: function (payloadtext) {
                return {
                    anthropic_version: "bedrock-2023-05-31",
                    messages: payloadtext,
                    temperature: 1,
                    max_tokens: 4096
                    // stream: true
                };
            },
        _createMistralPayloadFromModel: function (aMessages, stop, nonStream,oViewModel) {
                return {
                    model: "mistralai--mistral-large-instruct",
                    messages: aMessages,
                    temperature: oViewModel.getProperty("/comnPopUpModelParamTemp"),
                    top_p: oViewModel.getProperty("/comnPopUpModelParamTopP"),
                    frequency_penalty: oViewModel.getProperty("/comnPopUpModelParamFreqP"),
                    presence_penalty: oViewModel.getProperty("/comnPopUpModelParamPresenceP"),
                    max_tokens: oViewModel.getProperty("/comnPopUpModelParamMaxLength"),
                    stop: stop,
                    stream: nonStream ? false : true
                };
            },
       _createAnthropicPayloadFromModel: function (aMessages, stop,oViewModel) {
        debugger
                return {
                    anthropic_version: "bedrock-2023-05-31",
                    messages: aMessages,
                    temperature: oViewModel.getProperty("/comnPopUpModelParamTemp"),
                    top_p: oViewModel.getProperty("/comnPopUpModelParamTopP"),
                    max_tokens: oViewModel.getProperty("/comnPopUpModelParamMaxLength"),
                    // stream: true
                };
            },
    _createModelPayload: function (aMessages, stop, nonStream) {
                return {
                    messages: aMessages,
                    temperature: this._savedTemperature,
                    top_p: this._savedTopP,
                    frequency_penalty: this._freqPenalty,
                    presence_penalty: this._prePenalty,
                    max_tokens: this._maxResponse,
                    stop: stop,
                    stream: nonStream ? false : true
                };
            },
 _createNovaProPayload: function (aMessages, stop, nonStream) {
                // Format messages for Nova Pro: convert 'system' to 'user' and wrap content
                const formattedMessages = aMessages.map(msg => {
                    const role = (msg.role === "system") ? "user" : msg.role;
                    return {
                        role: role,
                        content: [{ text: msg.content }]
                    };
                });

                return {
                    model: "amazon--nova-pro",
                    messages: formattedMessages,
                    inferenceConfig: {
                        temperature: this._savedTemperature,
                        topP: this._savedTopP,
                        maxTokens: this._maxResponse // Correct field name for Nova Pro
                    },
                    stopSequences: Array.isArray(stop) ? stop : [],
                    stream: nonStream ? false : true
                };
            },
    _createMistralMediumPayload: function (aMessages, stop, nonStream) {
                return {
                    model: "mistralai--mistral-medium-instruct",
                    messages: aMessages,
                    temperature: this._savedTemperature,
                    top_p: this._savedTopP,
                    frequency_penalty: this._freqPenalty,
                    presence_penalty: this._prePenalty,
                    max_tokens: this._maxResponse,
                    stop: stop,
                    stream: nonStream ? false : true
                };
            },
_createMistralSmallPayload: function (aMessages, stop, nonStream) {
                return {
                    model: "mistralai--mistral-small-instruct",
                    messages: aMessages,
                    temperature: this._savedTemperature,
                    top_p: this._savedTopP,
                    frequency_penalty: this._freqPenalty,
                    presence_penalty: this._prePenalty,
                    max_tokens: this._maxResponse,
                    stop: stop,
                    stream: nonStream ? false : true

                };
            },
         _createMistralPayload: function (aMessages, stop, nonStream) {
                return {
                    model: "mistralai--mistral-large-instruct",
                    messages: aMessages,
                    temperature: this._savedTemperature,
                    top_p: this._savedTopP,
                    frequency_penalty: this._freqPenalty,
                    presence_penalty: this._prePenalty,
                    max_tokens: this._maxResponse,
                    stop: stop,
                    stream: nonStream ? false : true
                };
            },  
                  _createGPTModelPayload: function (aMessages, nonStream) {
                return {
                    messages: aMessages,
                    temperature: 1,
                    // max_completion_tokens: this._maxResponse,
                    max_completion_tokens: 32000,
                    stop: null,
                    stream: nonStream ? false : true

                }
            }, 
                  _createAnthropicPayload: function (aMessages) {
                return {
                    anthropic_version: "bedrock-2023-05-31",
                    messages: aMessages,
                    temperature: this._savedTemperature,
                    top_p: this._savedTopP,
                    max_tokens: this._maxResponse
                    //stream: true
                };
            }, 
                processAPIResponse: async function (oController, payloadNonStream, response, apiModelName, busyDialog, apiUrl) {
            let oUsedToken, oResMsg, sResponse;

            // find the switchId for this tab
             var sSelectedIconTab = oController.selectedKeyFunct();
            // var oTextAreaId = tabToSwitchId[sSelectedIconTab];
            // const oTextArea = oController.getView().byId(oTextAreaId);
            // oTextArea.setValue("");
            // Helper function to allow UI to repaint between chunks
            function nextFrame() {
                return new Promise(resolve => requestAnimationFrame(resolve));
            }
            
            if (apiModelName === "anthropic--claude-3.5-sonnet" ||
                apiModelName === "anthropic--claude-3-haiku" ||
                apiModelName === "anthropic--claude-3-sonnet" ||
                apiModelName === "anthropic--claude-3-opus" ||
                apiModelName === "anthropic--claude-4-sonnet") {

                const aResponse = await response.json();
                sResponse = aResponse.content[0].text;
                delete aResponse.content[0].type;
                aResponse.content[0].role = aResponse.role;
                aResponse.content[0].content = sResponse;
                delete aResponse.content[0].text;
                oResMsg = aResponse.content[0];
                oUsedToken = aResponse.usage.input_tokens + aResponse.usage.output_tokens;

            }
            else if (apiModelName === "amazon--nova-pro") {
                const  reader = response.body.getReader();
                const decoder = new TextDecoder();

                let done = false;
                let accumulatedText = "";
                let result = "";
                let usageData = null;
                const sResponseChunks = [];

                function normalizeChunk(rawData) {
                    return rawData
                        // Fix keys: 'key': → "key":
                        .replace(/'([^']+)':/g, '"$1":')
                        // Fix values: : 'value' → : "value"
                        .replace(/:\s*'([^']*?)'/gs, (_, val) => {
                            // Escape special chars inside values
                            let safeVal = val
                                .replace(/\\/g, "\\\\")
                                .replace(/"/g, '\\"')
                                .replace(/\n/g, "\\n"); // normalize line breaks
                            return `: "${safeVal}"`;
                        })
                        // Remove trailing commas before } or ]
                        .replace(/,(\s*[}\]])/g, "$1");
                }

                while (!done) {
                   const  reader = response.body.getReader();
                    const { value, done: streamDone } = await reader.read();
                    done = streamDone;

                    const chunk = decoder.decode(value || new Uint8Array(), { stream: true });
                    accumulatedText += chunk;

                    const lines = accumulatedText.split("\n");
                    accumulatedText = lines.pop(); // keep unfinished line

                    for (const line of lines) {
                        if (!line.trim().startsWith("data: ")) continue;

                        const rawData = line.replace("data: ", "").trim();

                        if (rawData === "[DONE]") {
                            done = true;
                            break;
                        }

                        try {
                            const safeData = normalizeChunk(rawData);
                            const json = JSON.parse(safeData);

                            const deltaText =
                                json.contentBlockDelta?.delta?.text ||
                                json.generation ||
                                json.text ||
                                "";

                            if (deltaText) {
                                result += deltaText;
///check this text area update
                                // if (typeof oTextArea !== "undefined") {
                                //     oTextArea.setValue(result);
                                //     await nextFrame(); // Let UI update
                                // }

                                sResponseChunks.push({
                                    role: "assistant",
                                    content: deltaText
                                });
                            }

                            // Capture usage if present
                            if (json.usage) usageData = json.usage;

                        } catch (err) {
                            console.error("Failed to normalize/parse chunk:", rawData, err);
                        }
                    }
                }

                sResponse = result;
                oUsedToken = usageData?.totalTokens || 0;

                oResMsg = {
                    role: "assistant",
                    usedTokens: oUsedToken,
                    content: sResponse
                };
            }
            else if (response.body && typeof response.body.getReader === 'function') {
                //const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let done = false;
                let accumulatedText = '';
                const sResponseChunks = [];
                let result = ''; // Accumulated text for UI

                while (!done) {
                    const { value, done: streamDone } = await reader.read();
                    done = streamDone;

                    const chunk = decoder.decode(value, { stream: true });
                    accumulatedText += chunk;

                    const lines = accumulatedText.split('\n');
                    accumulatedText = lines.pop(); // keep unfinished line

                    for (const line of lines) {
                        if (line.trim().startsWith('data: ')) {
                            const data = line.replace('data: ', '').trim();
                            if (data === '[DONE]') {
                                done = true;
                                break;
                            }
                            try {
                                const json = JSON.parse(data);
                                const deltaText = json.choices?.[0]?.delta?.content;
                                busyDialog.close()

                                if (deltaText) {
                                    result += deltaText;


                                    // Optional: update a UI element like a TextArea
                                    // if (typeof oTextArea !== 'undefined') {
                                    //     oTextArea.setValue(result);
                                    //     await nextFrame(); // Let UI paint
                                    // }

                                    sResponseChunks.push({
                                        role: 'assistant',
                                        content: deltaText
                                    });
                                }
                            } catch (err) {
                                console.error('Stream parse error:', err);
                            }
                        }
                    }
                }

                sResponse = result;
                async function fetchTokenUsage() {

                    try {
                        const response = await fetch(apiUrl, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                ...oController.defaultHeaders
                            },
                            body: JSON.stringify(payloadNonStream)
                        });

                        const json = await response.json();
                        return json.usage?.total_tokens || null;
                    } catch (error) {
                        console.error("Token usage fetch failed:", error);
                        return null;
                    }
                }

                //////USage check Siddhi
            //    oUsedToken = await fetchTokenUsage();

            //     You can now use oUsedToken directly
            //     console.log("Used tokens:", oUsedToken);

                oResMsg = {
                    role: 'assistant',
                    content: sResponse
                };
            }

            else {
                const aResponse = await response.json();
                const choice = aResponse.choices?.[0];
                const message = choice?.message;

                sResponse = message?.content || '';
                oResMsg = {
                    role: message?.role || 'assistant',
                    content: sResponse
                };
                oUsedToken = aResponse.usage?.total_tokens || 0;
            }


            return {
                message: oResMsg,
                usedTokens: oUsedToken,
                rawText: sResponse
            };
        },
         getTabConfig: function (tabKey, controller) {
            const view = controller.getView();
            const { sUrl, sApiUrl } = controller;
            const appModel = view.getModel("appmodel");
            const responseModel = view.getModel("responseModel");

            const apiUrl = this.getApiUrl(aiModelName, aiSelected, this.sApiUrl);
            
            const oQuestionAI = view.byId(questionId)?.getValue();
            const oPromtModel = view.getModel(promptModel);
            const oComboBox = view.byId(promptId);
            const sSysMsg = responseModel.getProperty(threadPath + "/0/content");
            const sContent = appModel.getProperty(contentPath);
            const oContent = sContent + "\n" + oQuestionAI;
            const aMessages = responseModel.getProperty(threadPath);
            const oMsg = { role: "user", content: oContent };

            return {
                apiModel,
                apiModelName,
                apiUrl,
                oQuestionAI,
                oPromtModel,
                oComboBox,
                sPath: path,
                sSysMsg,
                oContent,
                oMsg,
                aMessages,
                userInputPath
            };
        },
         createAndFetchPromptDetails: function (
            oQuestionAI, sSelectedIconTab, existsInLocalData, _this, oPromtModel, oBundle, isFirstResponse
        ) {
            if (isFirstResponse && (!oQuestionAI || oQuestionAI.trim() === "")) {
                return;
            }
debugger
            var sUrl = "/lm/promptTemplates";
            var fourDigitId = Date.now().toString().slice(-4); 
            var uniqueName = sSelectedIconTab + "_" + fourDigitId + "_prompt";
            // var uniqueName = "prompt_" + sSelectedIconTab + "_" + Date.now();

            var oPayload = {
                name: uniqueName,
                version: "0.0.1",
                scenario: sSelectedIconTab,
                spec: {
                    template: [
                        {
                            role: "user",
                            content: oQuestionAI
                        }
                    ],
                    additional_fields: {
                        UserId: _this._loggedInUser,
                        ProjectId: _this._ProjectDetail
                    }
                }
            };
debugger
            var oResponseModel = _this.getView().getModel("responseModel");
            var originalPrompt = oResponseModel.getProperty("/originalPrompt") || "";
            var selectedPromptId = oResponseModel.getProperty("/selectedPromptId") || "";

            var isModified = originalPrompt.trim().toLowerCase() !== oQuestionAI.trim().toLowerCase();

            $.ajax({
                url: `${sUrl}?scenario=${encodeURIComponent(sSelectedIconTab)}`,
                method: "GET",
                contentType: "application/json",
                success: function (data) {
                    var existingPrompts = (data.resources || []).filter(function (item) {
                        return item.id === selectedPromptId;
                    });

                    if (existingPrompts.length > 0 && !isModified) {
                        return;
                    }
                    if (existingPrompts.length > 0 && isModified) {
                        sap.m.MessageBox.confirm("You have modified the selected prompt. Do you want to update it or create a new one?", {
                            actions: ["Update", "Create"],
                            onClose: function (oAction) {
                                if (oAction === "Update") {
                                    const existingPrompt = existingPrompts[0];
                                    const updatePayload = {
                                        name: existingPrompt.name,
                                        version: existingPrompt.version,
                                        scenario: existingPrompt.scenario,
                                        spec: {
                                            ...existingPrompt.spec,
                                            template: [{ role: "user", content: oQuestionAI }]
                                        }
                                    };

                                    $.ajax({
                                        url: sUrl,
                                        method: "POST",
                                        contentType: "application/json",
                                        data: JSON.stringify(updatePayload),
                                        success: function () {
                                            sap.m.MessageBox.success("Prompt updated.");
                                            _this.getDataPromptMsg();
                                        },
                                        error: function () {
                                            sap.m.MessageBox.error("Failed to update prompt.");
                                        }
                                    });
                                } else {
                                    _this.addPromptFr();
                                }
                            }
                        });
                        return;
                    }
                },
                error: function () {
                    sap.m.MessageBox.show(oBundle.getText("errorDataRetrieval"));
                }
            });
        },
        handleTabResponseDynamic:function(tabKey,
            getView,
            context,
            sResponse,
            oResMsg,
            oQuestionAI,
            oUsedToken,
            oToken,
            oViewModel){
            const fallbackMap = {
                all: { responseKey: "respKey_all", threadKey: "thread_all", viewModelKey: "allTabs", logPath: "/historyLog" },
            };

            const config = fallbackMap[tabKey] || {
                responseKey: tabKey,
                threadKey: tabKey,
                viewModelKey: tabKey,
                logPath: `/historyLog${tabKey}`
            };

            const responsePath = `/${config.responseKey}ResponseContent`;
            const threadPath = `/${config.threadKey}Thread`;
            const viewModelPath = `/${config.viewModelKey}/isResponseFileContent`;
            const tokenId = `${tabKey}token`;

            if (!context || typeof context.getView !== "function") {
                console.error("Invalid context or getView is not a function");
                return;
            }

            const view = context.getView();
            const oResponseModel = view.getModel("responseModel");

            if (!oResponseModel) {
                console.error("responseModel not found on the view");
                return;
            }

            oResponseModel.setProperty(responsePath, sResponse);

            const aMessages = oResponseModel.getProperty(threadPath) || [];
            aMessages.push(oResMsg);
            oResponseModel.setProperty(threadPath, aMessages);

            oViewModel.setProperty(viewModelPath, true);


            if (typeof context._addToHistoryLogGeneric === "function") {
                context._addToHistoryLogGeneric("API Response: " + sResponse, config.logPath);
                context._addToHistoryLogGeneric("API Prompt: " + oQuestionAI, config.logPath);
            } else {
                console.warn("Generic log function _addToHistoryLogGeneric not found in context");
            }

            const oUsage = getView().byId(tokenId);
            if (oUsage?.setText) {
                oUsage.setText("Token Limit : " + oUsedToken + " / " + oToken);
            }
        },
         handleTabApiSetupDynamic: function ({ tabKey, view, sApiUrl, sUrl }) {
            const map = {
                BS: ["BSgptModelSelect", "BSfileUploader", "/BSThread", "fileContentBSTextArea", "BSpdfpreview", "bsimagepreview", "BSUrl"],
                User: ["UserStorygptModelSelect", "UserStoryfileUploader", "/UserThread", "fileContentUserStoryTextArea", "UserStorypdfpreview", "userimagepreview", "UserUrl"],
                fstoconf: ["fsgptModelSelect", "fstofunconfileUploader", "/fsconfThread", "fileContentFsconfTextArea", "fsconfpdfpreview", "fsconfimagepreview", "fstoconfUrl"],
                fstots: ["gptModelSelect", "fsdToTsdfileUploader", "/fsThread", "fileContentFsTextArea", "fstotspdfpreview", "fstotsimagepreview", "fstotsUrl"],
                tstocode: ["gptModelTSSelect", "tsdtocodefileUploader", "/tsThread", "fileContentTsTextArea", "fstocodepdfpreview", "fstocodeimagepreview", "tstocodeUrl"],
                tstocodeGit: ["gptModelTSGitSelect", "tsdtocodeGitfileUploader", "/tsGitThread", "fileContentTsGitTextArea", "fstocodeGitpdfpreview", "fstocodeGitimagepreview", "tstocodeGitUrl"],
                coderem: ["gptModelcode", "codeRemediationFileUploader", "/ECCCodeThread", "fileECCContentTextArea", "coderempdfpreview", "coderemimagepreview", "coderemUrl"],
                codesum: ["gptModelsummary", "codeSummaryFileUploader", "/codeThread", "fileCodeContentTextArea", "codesumpdfpreview", "codesumimagepreview", "codesumUrl"]
            };

            const [modelId, uploaderId, threadPath, textAreaId, previewId, imagePreviewId, urlKey] = map[tabKey] ||
                [`${tabKey}gptModelSelect`, `${tabKey}fileUploader`, `/${tabKey}Thread`, `fileContent${tabKey}TextArea`, `${tabKey}pdfpreview`, `${tabKey}imagepreview`, `${tabKey}Url`];

            const modelSelect = view.byId(modelId);
            const selectedKey = modelSelect?.getSelectedKey();
            const selectedText = modelSelect?._getSelectedItemText();

            sUrl[urlKey] = selectedKey;
            const apiSelect = `/deployments/${selectedKey}/chat/completions?api-version=${sApiUrl}`;

            return {
                apiModel: selectedText,
                oFileUploader: view.byId(uploaderId),
                aMessages: view.getModel("responseModel").getProperty(threadPath),
                oTextArea: view.byId(textAreaId),
                opdfpreview: view.byId(previewId),
                imagePreview: view.byId(imagePreviewId),
                apiSelect
            };
        },
        handleTabPromptSetupDynamic: function ({ tabKey, view, sUrl, sApiUrl, oResponseModel }) {
            const map = {
                BS: ["BSgptModelSelect", "BSUrl", "BSQuestion", "/BSContent", "/BSThread", "BSPromptData", "BSprompt", "BSPromptData>"],
                User: ["UserStorygptModelSelect", "UserUrl", "UserStoryQuestion", "/UserContent", "/UserThread", "UserPromptData", "UserStoryprompt", "UserPromptData>"],
                fstoconf: ["fsgptModelSelect", "fstoconfUrl", "fsconfQuestion", "/fsconfContent", "/fsconfThread", "fstoconfPromptData", "fstoconfprompt", "fstoconfPromptData>"],
                fstots: ["gptModelSelect", "fstotsUrl", "fstotsQuestion", "fsContent", "/fsThread", "fstotsPromptData", "fstotsprompt", "fstotsPromptData>"],
                tstocode: ["gptModelTSSelect", "tstocodeUrl", "tstocodeQuestion", "/tsContent", "/tsThread", "tstocodePromptData", "tstocodeprompt", "tstocodePromptData>"],
                tstocodeGit: ["gptModelTSGitSelect", "tstocodeGitUrl", "tstocodeGitQuestion", "/tsGitContent", "/tsGitThread", "tstocodeGitPromptData", "tstocodeGitprompt", "tstocodeGitPromptData>"],
                coderem: ["gptModelcode", "coderemUrl", "eccCodeQuestion", "/ECCContent", "/ECCCodeThread", "coderemPromptData", "coderemprompt", "coderemPromptData>"],
                codesum: ["gptModelsummary", "codesumUrl", "codeSumQuestion", "/codeContent", "/codeThread", "codesumPromptData", "codesumprompt", "codesumPromptData>"]
            };

            const [modelId, urlKey, questionId, contentPath, threadPath, promptModelId, promptId, path] = map[tabKey] || [];
            const modelSelect = view.byId(modelId);
            const apiModel = modelSelect?.getSelectedKey();
            const apiModelName = modelSelect?._getSelectedItemText();
            sUrl[urlKey] = apiModel;

            const apiUrl = this.getApiUrl(apiModelName, urlKey, sUrl, sApiUrl);
            const oQuestionAI = view.byId(questionId)?.getValue();
            const sFileContent = view.getModel("appmodel").getProperty(contentPath) || "";
            const oContent = sFileContent + "\n" + oQuestionAI;
            const aMessages = oResponseModel.getProperty(threadPath) || [];
            const oMsg = { role: "user", content: oContent };
            aMessages.push(oMsg);
            oResponseModel.setProperty(threadPath, aMessages);

            return {
                apiModel,
                apiModelName,
                apiUrl,
                oQuestionAI,
                oContent,
                aMessages,
                oPromtModel: view.getModel(promptModelId),
                oComboBox: view.byId(promptId),
                sPath: path
            };
        },
         handleTabResponseUpdateDynamic: function ({
            tabKey,
            sResponse,
            oResMsg,
            oResponseModel,
            context,
            priceText,
            busyDialog,
            promptMsgData
        }) {
            const map = {
                BS: ["BSResponseContent", "/BSThread", "/historyLogBS", "BStoken"]
       };

            const [responsePath, threadPath, logPath, tokenId] = map[tabKey] || [];
            if (!responsePath || !threadPath || !logPath || !tokenId) return;
debugger
            oResponseModel.setProperty(`/${responsePath}`, sResponse);
            const aMessages = oResponseModel.getProperty(threadPath) || [];
            aMessages.push(oResMsg);
            oResponseModel.setProperty(threadPath, aMessages);

            // if (typeof context._addToHistoryLogGeneric === "function") {
            //     context._addToHistoryLogGeneric("API Response: " + sResponse, logPath);
            // }
            var histData = {
                        promptHistory: promptMsgData,
                        aiResponseHistory: sResponse
                    };
                    that.getOwnerComponent().getModel("historyModel").oData.push(histData);
                    that.getOwnerComponent().getModel("historyModel").refresh();
                    debugger
            const oUsage = context.getView().byId(tokenId);
            if (oUsage?.setText) oUsage.setText(priceText);
              busyDialog?.close();
        },
        handleUserMessageDynamic: function ({
            tabKey,
            view,
            oViewModel,
            oResponseModel
        }) {
            const configMap = {
                BS: { inputPath: "/BSuserInput", contentPath: "/BSContent", threadPath: "/BSThread", viewModelPath: "/BS/bFileContentChanged" },
                User: { inputPath: "/UserInput", contentPath: "/UserContent", threadPath: "/UserThread", viewModelPath: "/UserStory/bFileContentChanged" },
                fstoconf: { inputPath: "/fsconfuserInput", contentPath: "/fsconfContent", threadPath: "/fsconfThread", viewModelPath: "/FsToConf/bFileContentChanged" },
                fstots: { inputPath: "/fsuserInput", contentPath: "/fsContent", threadPath: "/fsThread", viewModelPath: "/FsToTs/bFileContentChanged" },
                tstocode: { inputPath: "/tsuserInput", contentPath: "/tsContent", threadPath: "/tsThread", viewModelPath: "/TsToCode/bFileContentChanged" },
                tstocodeGit: { inputPath: "/tsGituserInput", contentPath: "/tsGitContent", threadPath: "/tsGitThread", viewModelPath: "/tstocodeGit/bFileContentChanged" },
                coderem: { inputPath: "/ECCCodeuserInput", contentPath: "/ECCContent", threadPath: "/ECCCodeThread", viewModelPath: "/CodeRem/bFileContentChanged" },
                codesum: { inputPath: "/codesummaryuserInput", contentPath: "/CodeContent", threadPath: "/codeThread", viewModelPath: "/CodeSum/bFileContentChanged" }
            };

            const config = configMap[tabKey];
            if (!config) return;

            const appModel = view.getModel("appmodel");
            const isUserContent = oViewModel.getProperty(config.viewModelPath) === true;
            const fileContent = appModel.getProperty("/BSContent") || "";
            const userInput = appModel.getProperty(config.inputPath) || "";
            const content = fileContent + "\n" + userInput;

            const oMsg = {
                role: "user",
                content: content
            };

            const aMessages = oResponseModel.getProperty(config.threadPath) || [];
            aMessages.push(oMsg);
            oResponseModel.setProperty(config.threadPath, aMessages);

            appModel.setProperty(config.inputPath, "");

            return {
                oMsg,
                userInput,
                isUserContent,
                updatedThread: aMessages
            };
        },
    };
});