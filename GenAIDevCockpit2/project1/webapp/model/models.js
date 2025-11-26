sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/ui/Device"
], 
function (JSONModel, Device) {
    "use strict";

    return {
        /**
         * Provides runtime information for the device the UI5 app is running on as a JSONModel.
         * @returns {sap.ui.model.json.JSONModel} The device model.
         */
        createDeviceModel: function () {
            var oModel = new JSONModel(Device);
            oModel.setDefaultBindingMode("OneWay");
            return oModel;
        },
        createHistoryModel: function () {
            var oModel = new JSONModel({
                historyLogBS: [],
                historyLogUS: [],
                historyLogfs: [],
                historyLog: [],
                historyLog_01: [],
                historyLog_02: [],
                historyLog_03: [],
                historyLog_04: [],
                historyLog_Git: [],
                historyLog_aws: []
            });
            return oModel;
        },
         createViewModel: function (sSelectedProject) {
            return new JSONModel({
                gptModels: [],
                systemMsgResizeDialog: "",
                BS: {
                    systemKey: "",
                    systemKeyPrefix: "BusD_" + sSelectedProject + "_",
                    bFileContentChanged: false,
                    bsContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false
                    }
                },
                UserStory: {
                    systemKey: "",
                    systemKeyPrefix: "UserS_" + sSelectedProject + "_",
                    bFileContentChanged: false,
                    userContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false
                    }
                },
                FsToConf: {
                    systemKey: "",
                    systemKeyPrefix: "FSCon_" + sSelectedProject + "_",
                    bFileContentChanged: false,
                    fsContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false
                    }
                },
                FsToTs: {
                    systemKey: "",
                    systemKeyPrefix: "FsTs_" + sSelectedProject + "_",
                    bFileContentChanged: false,
                    fsToTsContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false
                    }
                },
                TsToCode: {
                    systemKey: "",
                    systemKeyPrefix: "TsCod_" + sSelectedProject + "_",
                    bFileContentChanged: false,
                    tsToContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false
                    }
                },
                tstocodeGit: {
                    systemKey: "",
                    systemKeyPrefix: "TsCodGit_" + sSelectedProject + "_",
                    bFileContentChanged: false,
                    tsToGitContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false,
                        BranchDdVisible: false
                    }
                },
                CodeRem: {
                    systemKey: "",
                    systemKeyPrefix: "CodeR_" + sSelectedProject + "_",
                    bFileContentChanged: false,
                    codeRemContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false
                    }
                },
                CodeSum: {
                    systemKey: "",
                    systemKeyPrefix: "CodeS_" + sSelectedProject + "_",
                    bFileContentChanged: false,
                    codeSumContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false
                    }
                },
                AI: {
                    systemKey: "",
                    bFileContentChanged: false,
                    bsContentBuffer: "",
                    isResponseFileContent: false,
                    Visible: {
                        SystemKeyVisible: false,
                        SystemTextAreaEditable: false
                    }
                },
                isParamPopupOpen: false,
                isParamPopupEdited: false,
                comnPopUpModelParamTemp: 0.7,
                comnPopUpModelParamTopP: 0.95,
                comnPopUpModelParamMaxLength: 4000,
                comnPopUpModelParamMax: 1200,
                comnPopUpModelParamFreqP: 0.1,
                comnPopUpModelParamPresenceP: 0.1,
                AiModelParamTemp: 0.7,
                AiModelParamTopP: 0.95,
                AiModelParamMaxLength: 4000,
                AiModelParamMax: 1200,
                AiModelParamFreqP: 0.1,
                AiModelParamPresenceP: 0.1
            });
        },
        createResponseModel: function(){
            var oResponseModel = new JSONModel({
                "responseModel":{
                    "content": ""
                }
            });
            return oResponseModel;
        },
        createHistoryModel: function () {
            var oModel = new JSONModel({
                historyLogBS: [],
                historyLogUS: [],
                historyLogfs: [],
                historyLog: [],
                historyLog_01: [],
                historyLog_02: [],
                historyLog_03: [],
                historyLog_04: [],
                historyLog_Git: [],
                historyLog_aws: []
            });
            return oModel;
        },

    };

});