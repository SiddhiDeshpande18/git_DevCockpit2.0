sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/f/library",
    "sap/ui/core/Fragment",
    "../model/formatter",
    "sap/ui/core/BusyIndicator",
    "aidevcp/ns/project1/model/models",
    "aidevcp/ns/project1/util/Utility",
    "sap/ui/export/Spreadsheet",
    "sap/ui/core/util/File",
    'sap/ui/Device',
    'sap/ui/model/Filter',
    'sap/ui/model/Sorter',
    'sap/m/MessageBox',
    "aidevcp/ns/project1/lib/pdf.min",
    "aidevcp/ns/project1/lib/pdf.worker.min",
    "aidevcp/ns/project1/lib/pdfmake.min",
    "aidevcp/ns/project1/lib/vfs_fonts",
    "aidevcp/ns/project1/xlxslibs/jszip",
    "aidevcp/ns/project1/xlxslibs/xlsx",
    "aidevcp/ns/project1/lib/index.umd",
], (Controller, fioriLibrary, Fragment, formatter, BusyIndicator, models, Utility, Spreadsheet, File, Device, Filter, Sorter, MessageBox) => {
    "use strict";
    const EdmType = fioriLibrary.EdmType;
    return Controller.extend("aidevcp.ns.project1.controller.View1", {
        formatter: formatter,
        defaultHeaders: {
            "AI-Resource-Group": "default",
            "Content-Security-Policy": "default-src'none'"
        },
        onInit() {
            this.oView = this.getView();
            this.oRouter = this.getOwnerComponent().getRouter();
            var currFragOpen = {
                frg: { "frName": "" }
            };
            this.isSystemSaved = false;
            var switchFragments = new sap.ui.model.json.JSONModel(currFragOpen);
            this.getView().setModel(switchFragments, "switchFragments");
            this._mViewSettingsDialogs = {};
            this._ProjectDetail = "";
            //////////////////detail page code
            //view model setting
            this.executedOnce = false;

            var oResponseModel = models.createResponseModel();
            this.getView().setModel(oResponseModel, "responseModel");
            var oResponseModel = models.createResponseModel();
            this.getView().setModel(oResponseModel, "responseModel");
            this._loggedInUser = this.getOwnerComponent().getModel("userInforModel").getData().email;
            var userinfoModelfrView1 = this.getOwnerComponent().getModel("userInforModel");
            this.getView().setModel(userinfoModelfrView1, "userinfoModelfrView1");
            var sSelectedProject = this.getOwnerComponent().getModel("NetworkGraphModel").getProperty("/selectedProject");

            var oViewModel = models.createViewModel(sSelectedProject);

            this.getView().setModel(oViewModel, "viewModel");
            console.log("ViewModel:", oViewModel.getData());
            var oModel = new sap.ui.model.json.JSONModel({
                selectedFileName: "",
                aFiles: [],
                aFilesList: [],
            });
            this.getView().setModel(oModel, "appmodel");

            this.getView().byId("navigationList").setSelectedKey("bdPMO");

            var keytoSend = this.getView().byId("navigationList").getSelectedKey();
            var keyObj = { keyD: keytoSend };
            var selKeyForDetailDetail = new sap.ui.model.json.JSONModel(keyObj);
            this.getView().setModel(selKeyForDetailDetail, "selKeyForDetailDetail");
            this.modelNameMap = {
                "d7bcd076748c9c61": "gpt-4o",
                "d1dcf14c93f05541": "gpt-4.1",
                "d20dba94dd9d7515": "gpt-4.1-nano",
                "d9f9ede70729e266": "gpt-5",
                "d06c326f80153769": "gpt-5-mini",
                "d5bc105c1dcb48ac": "gpt-5-nano",
                "d91d283aff00c61e": "gpt-4o",
                "d00ceeaa154e9783": "gpt-4o",
                "d374ec7a05c8ec2a": "amazon--nova-pro",
                "d89b3a28cd8f78d5": "anthropic--claude-3-opus",
                "d846826953c43072": "anthropic--claude-4-sonnet",
                "d3f5f47afd8a8164": "gpt-4o",
                "d5c02aa14db581a4": "gpt-4o",
                "d0aec55afed778c6": "mistralai--mistral-large-instruct",
                "da7fd194bfd71489": "mistralai--mistral-small-instruct",
                "d655e786fdba825c": "anthropic--claude-3-sonnet",
                "dcb82c5f060a5d73": "anthropic--claude-3-haiku",
                "d5ebce13f1b87f8d": "anthropic--claude-3.5-sonnet"
            };
            var oModel = new sap.ui.model.json.JSONModel();
            // oModel.setData(tokenConfigByTab);
            this.getView().setModel(oModel, "TokenLimit");
            console.log("Token Data:", this.getView().getModel("TokenLimit").oData);
            var flagModel = new sap.ui.model.json.JSONModel({
                isAdmin: false // Default value
            });
            this.getView().setModel(flagModel, "flagModel");
            ////debugger
            this.getView().byId("selModel").setSelectedKey("M1");
            // this.getView().byId("selModel").setSelectedIndex([1]);
            ///for select list
            ////debugger
            var oModel = new sap.ui.model.json.JSONModel({
                selectedFileName: "",
                aFiles: [],
                aFilesList: [],
            });
            this.getView().setModel(oModel, "appmodel");
            var fileViewModel = new sap.ui.model.json.JSONModel({});
            this.getView().setModel(fileViewModel, "fileViewModel");
            this.getFiles();
            window.onbeforeunload = function (event) {

                that.getLogoutTime();

                return "";
            };
            var oResponseModel = this.getView().getModel("responseModel");
            oResponseModel.setProperty("/selectedPromptId", "");
            oResponseModel.setProperty("/originalPrompt", "");
            var initPromptModel = new sap.ui.model.json.JSONModel([]);
            this.getView().setModel(initPromptModel, "BSPromptData");
            ////////////////////// end of det page code
        },
        getFiles: function () {
            BusyIndicator.show();
            var scenarioSel = this.getView().byId("navigationList").getSelectedKey();
            var scenario = "";
            switch (scenarioSel) {
                case "bdPMO":
                    scenario = "BS";
                    break;
                case "usrCr":
                    scenario = "User";
                    break;
                case "fcFSD":
                    scenario = "fstoconf";
                    break;
                case "osdTSD":
                    scenario = "fstots";
                    break;
                case "cdGen":
                    scenario = "tstocode";
                    break;
                // case "tstocodeGit":
                //      keyConst = "TsCodGit_CG-DevCockpit_";
                //     break;
                case "cdRem":
                    scenario = "coderem";
                    break;
                case "cdSum":
                    scenario = "codesum";
                    break;
            }
            //files
            var sSelectedIconTab = scenario;
            var listObjectsUrl = `/cockpit/getFiles?Category=${sSelectedIconTab}&Project=${this._ProjectDetail}`;
            var that = this;

            $.ajax({
                url: listObjectsUrl,
                type: "GET",
                headers: that.defaultHeaders,
                success: function (data) {
                    var ObjectStorageFile = new sap.ui.model.json.JSONModel();
                    var fileNames = [];

                    var contents = data?.value?.data?.Contents;
                    if (contents) {
                        var filteredFiles = contents.filter(item => item.category === sSelectedIconTab);
                        if (filteredFiles.length > 0) {
                            fileNames = filteredFiles.map(file => ({
                                Key: file.Key,
                                Name: file.Key.split('/').pop()
                            }));
                        }
                    }

                    ObjectStorageFile.setData(fileNames);
                    that.getView().setModel(ObjectStorageFile, "ObjectFileList");
                    BusyIndicator.hide();

                    // var oBinding = oSelectDialog.getBinding("items");
                    // if (oBinding) {
                    //     oBinding.filter([]);
                    // }
                },
                error: function (xhr, status, error) {
                    // Handle error if needed
                    BusyIndicator.hide();
                }
            });
        },
        onBeforeRendering: function () {
            //get Project List
            var prjdata = [];
            var that = this;
            var prjModel = new sap.ui.model.json.JSONModel(prjdata);
            this.getView().setModel(prjModel, "prjModel");
            this.getTime();
            ////debugger
            if (!this._loggedInUser) {
                MessageBox.error("User ID is missing.");
                return; // Stop further execution
            }

            BusyIndicator.show();
            $.ajax({

                url: '/cockpit/getProjectDetailsOfUser(UserId=\'' + this._loggedInUser + '\')',
                method: "GET",
                contentType: "application/json",
                success: function (data) {
                    this.getOwnerComponent().getModel("NetworkGraphModel").setProperty("/projects", data.value.result.Project_Details);
                    that.getView().getModel("prjModel").setProperty("/projects", data.value.result.Project_Details);
                    that.openPrjFragment();
                    BusyIndicator.hide();
                }.bind(this),
                error: function (err) {
                    BusyIndicator.hide();
                    MessageToast.show("Failed to load projects");
                }.bind(this)
            });
        },
        openPrjFragment: async function () {
            BusyIndicator.show();
            if (!this.prjFrg) {
                this.prjFrg = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.ProjectList"
                }).then(function (oDialog) {
                    this.prjFrg = oDialog;
                    oDialog.open();
                    BusyIndicator.hide();
                }.bind(this));
            } else {
                BusyIndicator.hide();
            }
        },
        onProjectSelected: function (oEvent) {
            //debugger
            var oSelectedItem = oEvent.getSource();
            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext("prjModel");
            var projectId = oContext.getProperty("project");
            this._ProjectDetail = projectId;
            // var selprojModel =
            this.getView().getModel("prjModel").setProperty("/selectedProject", projectId);
            this.getOwnerComponent().getModel("NetworkGraphModel").setProperty("/selectedProject", projectId);
            this.closeSysKeyFr();
            //this.updateProjectDetails(oEvent);
        },

        onAfterRendering: function () {
            //debugger
            ///call to gpt models
            this.callChatGPTModel();
            ///for switching between system and prompt fragment
            var switchTemplate = { roleofTemplate: "" };
            var switchTempModel = new sap.ui.model.json.JSONModel(switchTemplate);
            this.getView().setModel(switchTempModel, "switchTempModel");
            this.getFiles();
        },
        callChatGPTModel: async function () {
            // var isClient = roles.isClient;
            // var isDev = roles.isDev;
            BusyIndicator.show();
            var that = this;
            var isClient = undefined;
            var isDev = undefined;
            var userModel = await this.getOwnerComponent().getModel("userInforModel");
            var fullname = userModel.getData().firstname + userModel.getData().lastname;
            var oPayload = {
                User_Email_Id: userModel.getData().email,
                userName: fullname
            }
            // checkis rolde added issue in payload object
            var payload = {};
            payload["payload"] = oPayload;
            BusyIndicator.show();
            $.ajax({

                url: '/cockpit/getDeployments',
                type: "POST",
                headers: {
                    "SAP-Connectivity-SCC-Location_ID": "PBS"
                },
                contentType: "application/json",
                data: JSON.stringify(payload),

                success: function (data, status, xhr) {
                    var aresult = data.value.result;
                    that.sApiUrl = aresult.sqlResponse.APIVERSION;


                    var updatedGptModels = data.value.result.deployments.map(function (modelName) {
                        var modelType = "";
                        if (modelName.details.resources.backendDetails.model.name.includes("gpt")) {
                            modelType = "GPT";
                        } else if (modelName.details.resources.backendDetails.model.name.includes("mistral")) {
                            modelType = "Mistral";
                        } else if (modelName.details.resources.backendDetails.model.name.includes("claude")) {
                            modelType = "Anthropic";
                        }
                        else if (modelName.details.resources.backendDetails.model.name.includes("amazon")) {
                            modelType = "Amazon";
                        } else {
                            modelType = "Others";
                        }
                        return {
                            key: modelName.id,
                            text: modelName.details.resources.backendDetails.model.name,
                            aiType: modelType
                        };
                    });

                    that.SelectedModel = updatedGptModels[0].text.configurationName;
                    var oViewModel = that.getView().getModel("viewModel");
                    oViewModel.setProperty("/gptModels", updatedGptModels);
                    //debugger
                    that.getView().byId("selModel").setSelectedKey("d7bcd076748c9c61");
                    var apiUrl = "/deployments/" + updatedGptModels[0].key + "/chat/completions?api-version=" + that.sApiUrl;

                    that.sUrl = {
                        BSUrl: "",
                        AIUrl: "",
                        UserUrl: "",
                        fstoconfUrl: "",
                        fstotsUrl: "",
                        tstocodeUrl: "",
                        tstocodeGitUrl: "",
                        coderemUrl: "",
                        codesumUrl: ""
                    };

                    Object.keys(that.sUrl).forEach(key => {
                        that.sUrl[key] = apiUrl;
                    });

                    var aimodels = updatedGptModels[0].text;
                    that.amodels = {
                        gpt32kmodel: "",
                        gpt4model: "",
                        gpt4omodel: "",
                        gpt35model: "",
                        gptpractmodel: "",
                        mistralmodel: "",
                        sonnetmodel: "",
                        textmodel: "",
                        textv2model: ""
                    };
                    Object.keys(that.amodels).forEach(key => {
                        that.amodels[key] = aimodels;
                    });
                    // that.getDataPromptMsg();
                    BusyIndicator.hide();
                }.bind(this),
                error: function (jqXhr, textStatus, errorMessage) {
                    MessageBox.show(errorMessage);
                    // sap.m.MessageBox.error(
                    //     oBundle.getText("errorResourceGrpAuth"), {
                    //     title: "Authorization Error",
                    //     actions: [sap.m.MessageBox.Action.OK]
                    // });
                    BusyIndicator.hide();
                }.bind(this)
            });

        },
        onListItemPress: async function (eveKey) {
            // var oFCL = this.oView.getParent().getParent().byId("flexibleColumnLayout");
            // oFCL.setLayout(library.LayoutType.TwoColumnsBeginExpanded);
            // var productPath = oEvent.getSource().getBindingContext("products").getPath(),
            // 	product = productPath.split("/").slice(-1).pop();

            //this.oRouter.navTo("Detail", { layout: fioriLibrary.LayoutType.TwoColumnsMidExpanded });
            //debugger
            this.onRefresh();


            var selectedAI = this.getView().byId("selModel").getSelectedItem().mProperties.text;
            if (eveKey.getParameters().item.getProperty("key")) {
                this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));
                if (eveKey.getParameters().item.getProperty("key") == "userLogKey") {
                    this.getView().getModel("switchFragments").setProperty("/frg/frName", "user");
                    this.getView().getModel("switchFragments").refresh();
                    this.onAdminLogIconTabBarPress();

                } else if (eveKey.getParameters().item.getProperty("key") == "adminLogKey") {
                    this.getView().getModel("switchFragments").setProperty("/frg/frName", "admin");
                    this.getView().getModel("switchFragments").refresh();
                    this.onAdminLogIconTabBarPress();

                } else if (eveKey.getParameters().item.getProperty("key") == "knowlegdeB") {
                    this.getView().getModel("switchFragments").setProperty("/frg/frName", "knowlB");
                    this.getView().getModel("switchFragments").refresh();
                    var keytoSend = eveKey.getParameters().item.getProperty("key");
                    this.apiLink = "https://knowledge-management-chatbot-genai-hub-2.cfapps.eu10.hana.ondemand.com/simple-ai-chatbot"; //"https://generalchatbot.cfapps.us10-001.hana.ondemand.com/simple-ai-chatbot";
					//var query = this.getView().byId("userInput").getValue();
                    var query="Open Google.com"
			        var session_id = "newsessionTTE";
                    var payload = {
						"question": query,
						"session_id": session_id
					};
                    $.ajax({
						url: this.apiLink,
						method: "POST",
						contentType: "application/json",
						data: JSON.stringify(payload),
						success: function (data, textStatus, jqXHR) {
							var chatModel = that.getView().getModel("chatModel");
                            	//debugger
						}.bind(this),
						error: function (jqXHR, textStatus, errorThrown) {
							that.oBusyDialog.close();
							sap.m.MessageBox.error("POST request failed. Error: " + textStatus);
							console.error("POST request failed. Error message:", errorThrown);
							console.error("Error details:", jqXHR.responseText);
						}
					});
                    //var keyObj = { keyD: keytoSend };
                    //var selKeyForDetailDetail = new sap.ui.model.json.JSONModel(keyObj);
                   // this.getView().getModel("selKeyForDetailDetail").setProperty("/keyD", keytoSend);
                    //var kbkey = "kb";
                    //debugger
                    //const newKnowB = new KnowledgeBase();
                    //this.oRouter.navTo("KnowledgeBase",{kb:kbkey});
                    //   if (!this.kbfr) {
                    //                     this.kbfr = await this.loadFragment({
                    //                         name: "aidevcp.ns.project1.fragment.KnowledgeBase",
                    //                         controller: newKnowB 
                    //                     }).then(function (oDialog) {
                    //                         this.kbfr = oDialog; // Store the dialog instance
                    //                         oDialog.open();
                    //                         BusyIndicator.hide();
                    //                     }.bind(this));
                    //                 } else {
                    //                     BusyIndicator.hide();
                    //                     this.kbfr.open(); // Reuse the existing instance
                    //                 }
                    this.onAdminLogIconTabBarPress();
                } else if (eveKey.getParameters().item.getProperty("key") == "promptlib") {
                    this.getView().getModel("switchFragments").setProperty("/frg/frName", "promptlibpr");
                    this.getView().getModel("switchFragments").refresh();
                    this.onAdminLogIconTabBarPress();
                } else if (eveKey.getParameters().item.getProperty("key") == "fb") {
                    this.openFBfr();
                } else if (eveKey.getParameters().item.getProperty("key") == "bdPMO") {
                    //system
                    this.getFiles();
                    this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));

                } else if (eveKey.getParameters().item.getProperty("key") == "usrCr") {
                    //replacing BSdata with each selected tab data
                    //system
                    this.getFiles();
                    this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));

                }
                else if (eveKey.getParameters().item.getProperty("key") == "fcFSD") {
                    //replacing BSdata with each selected tab data
                    //system
                    this.getFiles();
                    this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));

                }
                else if (eveKey.getParameters().item.getProperty("key") == "osdTSD") {
                    //replacing BSdata with each selected tab data
                    //system
                    this.getFiles();
                    this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));

                }
                else if (eveKey.getParameters().item.getProperty("key") == "cdGen") {
                    //replacing BSdata with each selected tab data // code gen //no git code tab
                    //system
                    this.getFiles();
                    this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));

                }
                else if (eveKey.getParameters().item.getProperty("key") == "cdRem") {
                    //replacing BSdata with each selected tab data
                    //system
                    this.getFiles();
                    this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));

                }
                else if (eveKey.getParameters().item.getProperty("key") == "cdSum") {
                    //replacing BSdata with each selected tab data
                    //system
                    this.getFiles();
                    this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));

                }
                else if (eveKey.getParameters().item.getProperty("key") == "tutKey") {
                    /////
                    this.getFiles();
                    this.getView().byId("navigationList").setSelectedKey(eveKey.getParameters().item.getProperty("key"));
                }
                else {
                    var keytoSend = eveKey.getParameters().item.getProperty("key");
                    var keyObj = { keyD: keytoSend };
                    //var selKeyForDetailDetail = new sap.ui.model.json.JSONModel(keyObj);
                    this.getView().getModel("selKeyForDetailDetail").setProperty("/keyD", keytoSend);
                    this.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: selectedAI, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });

                }
                var keytoSend = eveKey.getParameters().item.getProperty("key");
                var keyObj = { keyD: keytoSend };
                //var selKeyForDetailDetail = new sap.ui.model.json.JSONModel(keyObj);
                this.getView().getModel("selKeyForDetailDetail").setProperty("/keyD", keytoSend);

                this.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: selectedAI, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });

            }
        },
        onAdminLogIconTabBarPress: async function () {

            var oview = this.getView();
            var that = this;
            var UserloginModel = new sap.ui.model.json.JSONModel();
            oview.setModel(UserloginModel, "UserloginModel");
            BusyIndicator.show();
            ////////
            //debugger
            if (this.getView().getModel("switchFragments").getProperty("/frg/frName") == "admin") {
                //user list log start
                BusyIndicator.show();
                $.ajax({
                    url: '/cockpit/getLoginDetailsOfAllUser1',
                    type: "POST",
                    contentType: "application/json",

                    success: function (data, status, xhr) {
                        var flattenedData = [];

                        data.value.result.forEach(function (session) {
                            if (session.models && Array.isArray(session.models)) {
                                session.models.forEach(function (model) {
                                    model.model_name = that.modelNameMap?.[model.model_id] || model.model_id;
                                });
                            }

                            flattenedData.push({
                                USERNAME: session.USERNAME,
                                EMAIL_ID: session.EMAIL_ID,
                                date: new Date(session.date).toLocaleDateString('en-GB'),
                                project: session.project === "null" ? " " : session.project,
                                totalSessions: session.totalSessions,
                                totalDuration: session.totalDuration,
                                totalTokensConsumed: session.totalTokensConsumed,
                                models: session.models || []
                            });
                        });


                        UserloginModel.setData(flattenedData);
                        UserloginModel.refresh();

                    },

                    error: function (jqXhr, textStatus, errorMessage) {
                        console.log("Error");
                        console.log(JSON.parse(jqXhr.responseText).error.message);
                        BusyIndicator.hide()
                    }
                });
                if (!this.adminLogList) {
                    this.adminLogList = await this.loadFragment({
                        name: "aidevcp.ns.project1.fragment.UserListLog"
                    }).then(function (oDialog) {
                        this.adminLogList = oDialog; // Store the dialog instance
                        oDialog.open();
                        BusyIndicator.hide();
                    }.bind(this));
                } else {
                    BusyIndicator.hide();
                    this.adminLogList.open(); // Reuse the existing instance
                }
            } else if (this.getView().getModel("switchFragments").getProperty("/frg/frName") == "user") {

                var mailId = this.getOwnerComponent().getModel("userInforModel").getProperty("/email");
                var that = this;
                var oPayload = {
                    Email_Id: mailId
                };
                var oPayload1 = JSON.stringify(oPayload);
                BusyIndicator.show();
                $.ajax({
                    url: '/cockpit/getLoginDetails1',
                    type: "POST",
                    contentType: "application/json",
                    data: oPayload1,
                    success: function (data, status, xhr) {
                        var flattenedData = [];
                        var mailId = data.value.result.EMAIL_ID;
                        var uname = data.value.result.USERNAME;

                        data.value.result.sessionHistory.forEach(function (session) {

                            session.models.forEach(function (model) {
                                model.model_name = that.modelNameMap?.[model.model_id] || model.model_id;
                            });

                            flattenedData.push({
                                USERNAME: uname,
                                EMAIL_ID: mailId,
                                date: new Date(session.date).toLocaleDateString('en-GB'),
                                totalSessions: session.totalSessions,
                                totalDuration: session.totalDuration,
                                totalTokensConsumed: session.totalTokensConsumed,
                                project: session.project,
                                models: session.models || [],
                                selectedModelId: "",
                                selectedModelToken: ""
                            });

                        });

                        UserloginModel.setData(flattenedData);
                        UserloginModel.refresh();

                    },
                    error: function (jqXhr, textStatus, errorMessage) {
                        console.log("Error");
                        console.log(JSON.parse(jqXhr.responseText).error.message);
                        BusyIndicator.hide();
                    }
                });
                if (!this.adminLogList) {
                    this.adminLogList = await this.loadFragment({
                        name: "aidevcp.ns.project1.fragment.UserListLog"
                    }).then(function (oDialog) {
                        this.adminLogList = oDialog; // Store the dialog instance
                        oDialog.open();
                        BusyIndicator.hide();
                    }.bind(this));
                } else {
                    BusyIndicator.hide();
                    this.adminLogList.open(); // Reuse the existing instance
                }
            } else if (this.getView().getModel("switchFragments").getProperty("/frg/frName") == "promptlibpr") {
                var msgTypData = [{
                    msgkey: "msgSys",
                    msgText: "System"
                },
                {
                    msgkey: "msgPr",
                    msgText: "Prompt"
                }];
                var msgtypeModel = new sap.ui.model.json.JSONModel(msgTypData);
                this.getView().setModel(msgtypeModel, "msgtypeModel");

                var catData = [{
                    catkey: "BS",
                    catText: "Business Discussion/PMO"
                },
                {
                    catkey: "User",
                    catText: "User Story Creation"
                },
                {
                    catkey: "fstoconf",
                    catText: "Functional Configuration/FSD"
                },
                {
                    catkey: "fstots",
                    catText: "OSD/TSD"
                },
                {
                    catkey: "tstocode",
                    catText: "Code Generation"
                },
                {
                    catkey: "coderem",
                    catText: "Code Remediation"
                },
                {
                    catkey: "codesum",
                    catText: "code Summary"
                },
                {
                    catkey: "tut",
                    catText: "Technical Unit Testing"
                }];
                var catModel = new sap.ui.model.json.JSONModel(catData);
                this.getView().setModel(catModel, "catModel");
                if (!this.adminLogList) {
                    this.adminLogList = await that.loadFragment({
                        name: "aidevcp.ns.project1.fragment.UserListLog"
                    }).then(function (oDialog) {
                        this.adminLogList = oDialog; // Store the dialog instance
                        oDialog.open();
                        var url = "/lm/promptTemplates?scenario=BS&version=0.0.1";
                        that.onSearch(url);
                        BusyIndicator.hide();
                    }.bind(this));
                } else {
                    BusyIndicator.hide();
                    this.adminLogList.open(); // Reuse the existing instance
                }
            } else {
                //debugger
                if (!this.adminLogList) {
                    this.adminLogList = await this.loadFragment({
                        name: "aidevcp.ns.project1.fragment.UserListLog"
                    }).then(function (oDialog) {
                        this.adminLogList = oDialog; // Store the dialog instance
                        oDialog.open();
                        BusyIndicator.hide();
                    }.bind(this));
                } else {
                    BusyIndicator.hide();
                    this.adminLogList.open(); // Reuse the existing instance
                }
            }

        },
        closeAdminLogListFragment: function () {
            for (var i = 0; i < this.getView().getDependents().length; i++) {
                if (this.getView().getDependents()[i].isOpen()) {
                    this.getView().getDependents()[i].close();
                }
            }

        },
        openFBfr: async function () {
            //debugger
            var fbObj = {
                "priority": "Low",
                "issueType": "Technical",
                "issueSubject": "",
                "issueDesc": "",
                "CreatedBy": ""

            };
            this.getView().getModel("appmodel").setProperty("/feedbackForm", fbObj);
            if (!this.fbFragment) {
                this.fbFragment = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.Feedback"
                }).then(function (oDialog) {
                    this.fbFragment = oDialog; // Store the dialog instance
                    oDialog.open();

                }.bind(this));
            } else {
                this.fbFragment.open();

            }
        },
        onFeedbackSubmit: function () {
            //debugger
            var oModel = this.getView().getModel("appmodel"),
                sPriority = oModel.getProperty("/feedbackForm/priority"),
                sIssueSub = oModel.getProperty("/feedbackForm/issueSubject"),
                sIssueDetail = oModel.getProperty("/feedbackForm/issueDesc"),
                sIssueType = oModel.getProperty("/feedbackForm/issueType"),
                that = this;
            var oBundle = this.getView().getModel("i18n").getResourceBundle();
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const formattedDate = `${year}-${month}-${day}`;
            const formattedTime = `${hours}:${minutes}:${seconds}`;
            const dateTime = `${formattedDate} ${formattedTime}`;
            console.log("Date and Time:", dateTime);

            if (!sPriority || !sIssueDetail || !sIssueSub || !sIssueType) {
                sap.m.MessageBox.information(oBundle.getText("fillDetails"));
                return
            }
            var oPayload = {
                "Priority": sPriority,
                "IssueType": sIssueType,
                "IssueTitle": sIssueSub,
                "IssueDetail": sIssueDetail,
                "UserId": this.getOwnerComponent().getModel("userInforModel").getProperty("/email"),
                "DateTime": dateTime
            };
            var payload = {};
            payload["payload"] = oPayload;
            oModel.setProperty("/feedbackDialog", oPayload);
            BusyIndicator.show();


            $.ajax({
                url: "/cockpit/createFeedback",
                method: "POST",
                contentType: "application/json",
                data: JSON.stringify(payload),
                success: async function (data, status, xhr) {
                    var oFeedbackInit = {
                        "priority": "Low",
                        "issueType": "Technical",
                        "issueSubject": "",
                        "issueDesc": "",
                        "CreatedBy": ""
                    }
                    oModel.setProperty("/feedbackForm", oFeedbackInit);
                    BusyIndicator.hide();
                    that.closeSysKeyFr();
                    if (!that.tyfbFragment) {
                        that.tyfbSuccessFragment = await that.loadFragment({
                            name: "aidevcp.ns.project1.fragment.FeedbackSuccess"
                        }).then(function (oDialog) {
                            that.tyfbSuccessFragment = oDialog; // Store the dialog instance
                            oDialog.open();

                        }.bind(that));
                    } else {
                        that.tyfbSuccessFragment.open();

                    }
                    // sap.m.MessageBox.information(oBundle.getText("thankYouFeedback"));
                },
                error: function (jqXhr, textStatus, errorMessage) {
                    BusyIndicator.hide();
                    // sap.m.MessageBox.error(oBundle.getText("errContactITTeam"));
                }
            });
        },
        onPressFeedbackEmail: function () {
            var oModel = this.getView().getModel("appmodel"),
                sIssueSub = oModel.getProperty("/feedbackForm/issueSubject") || " ",
                sIssueDetail = oModel.getProperty("/feedbackForm/issueDesc") || " ";
            window.location.href = "mailto:naassap-technicalsolutioncenter.in@capgemini.com?subject=" + sIssueSub + "&body=" + sIssueDetail;
        },
        onIconTabBarselect: async function (selKey) {
            //unused function
            if (selKey.getParameter("key") == "adMaster") {
                this.getView().getModel("switchFragments").setProperty("/frg/frName", "admin");
                this.getView().getModel("switchFragments").refresh();
                // this.getView().getModel("switchFragments").getData().frg.frName="admin";

                if (!this.adminLogList) {
                    this.adminLogList = await this.loadFragment({
                        name: "aidevcp.ns.project1.fragment.UserListLog"
                    }).then(function (oDialog) {
                        this.adminLogList = oDialog; // Store the dialog instance
                        oDialog.open();

                    }.bind(this));
                } else {
                    this.adminLogList.open();

                }
            }
        },
        onToggle: function () {
            const oSideNavigation = this.byId("sideNavigation"),
                bExpanded = oSideNavigation.getExpanded();

            oSideNavigation.setExpanded(!bExpanded);
            var selectedAI = this.getView().byId("selModel").getSelectedItem().mProperties.text;
            //debugger
            var keyNeeded = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
            if (!bExpanded == false) {
                this.oRouter.navTo("DetailDetail", { dispKey: keyNeeded, aimodel: selectedAI, layout: fioriLibrary.LayoutType.TwoColumnsMidExpanded })
            } else {
                this.oRouter.navTo("DetailDetail", { dispKey: keyNeeded, aimodel: selectedAI, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });
            }
        },
        openAddFileFr: async function () {
            var fileData = [{
                fileType: "pdf",
                fileName: "",
                uploadedBy: "Sam",
                uploadedOn: "",
                fileSize: "25 KB",
                status: "new"
            },
            {
                fileType: "xls",
                fileName: "",
                uploadedBy: "Dean",
                uploadedOn: "",
                fileSize: "30 KB",
                status: "cancelled"
            },
            {
                fileType: "doc",
                fileName: "",
                uploadedBy: "Winchester",
                uploadedOn: "",
                fileSize: "23 KB",
                status: "in progress"
            },
            {
                fileType: "docx",
                fileName: "",
                uploadedBy: "Bobby",
                uploadedOn: "",
                fileSize: "20 KB",
                status: "success"
            },
            {
                fileType: "",
                fileName: "",
                uploadedBy: "Siddhi",
                uploadedOn: "",
                fileSize: "15 KB",
                status: "failed"
            },
            ];
            var fileModel = new sap.ui.model.json.JSONModel(fileData);
            this.getView().setModel(fileModel, "fileModel");
            if (!this.addFileFr) {
                this.addFileFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.AddFile"
                }).then(function (oDialog) {
                    this.addFileFr = oDialog; // Store the dialog instance
                    oDialog.open();
                }.bind(this));
            } else {
                this.addFileFr.open(); // Reuse the existing instance
            }
        },
        /////////////////////Detail page functions
        openAddExFragment: async function () {
            //debugger
            if (!this.addExFr) {
                this.addExFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.AddExamples"
                }).then(function (oDialog) {
                    this.addExFr = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {

                this.addExFr.open(); // Reuse the existing instance
            }
        },
        cancelAddEx: function () {
            for (var i = 0; i < this.getView().getDependents().length; i++) {
                if (this.getView().getDependents()[i].isOpen()) {
                    this.getView().getDependents()[i].close();
                }
            }
        },
        handleValueHelp: async function (evClick) {
            if (evClick.getSource().getId().includes("multiInputPrompt")) {
            }
            if (!this.sysKeySelFr) {
                BusyIndicator.show();
                this.sysKeySelFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.SystemKeySelection"
                }).then(function (oDialog) {
                    this.sysKeySelFr = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    if (evClick.getSource().getId().includes("multiInputPrompt")) {
                        this.getDataPromptMsg();
                    } else {
                        this.getDataSysMsg();
                    }
                    BusyIndicator.hide();
                    oDialog.open();
                }.bind(this));
            } else {
                if (evClick.getSource().getId().includes("multiInputPrompt")) {
                    this.getDataPromptMsg();
                } else {
                    this.getDataSysMsg();
                }
                this.sysKeySelFr.open();
                BusyIndicator.hide();
            }
        },
        closeSysKeyFr: function () {
            if (this.getView().getModel("viewModel").getProperty("/isParamPopupOpen")) {
                this.getView().getModel("viewModel").setProperty("/isParamPopupOpen", false);
            }
            for (var i = 0; i < this.getView().getDependents().length; i++) {
                if (this.getView().getDependents()[i].isOpen()) {
                    this.getView().getDependents()[i].close();
                }
            }
        },
        onlistSysKeySel: function (selKeySys) {
            //debugger
            var descToExpanded = {};
            //Prompt
            if (this.getView().getModel("systemKeysModel").oData[0].fragmentName.includes("Prompt")) {
                this.getView().byId("multiInputPrompt").setValue(selKeySys.getSource().getProperty("title"));
                this.getView().byId("descTxtAreaPrompt").setValue(selKeySys.getSource().getProperty("description"));
                descToExpanded = { exTxt: selKeySys.getSource().getProperty("description") };
                this.getView().byId("editPrm").setVisible(true);

            } else if (this.getView().getModel("systemKeysModel").oData[0].fragmentName.includes("System")) {
                //systemkey
                this.getView().byId("multiInputSystem").setValue(selKeySys.getSource().getProperty("title"));
                this.getView().byId("descTxtArea").setValue(selKeySys.getSource().getProperty("description"));
                descToExpanded = { exTxt: selKeySys.getSource().getProperty("description") };

                this.getView().byId("editSys").setVisible(true);
                this.getView().byId("multiInputSystem").setEnabled(false);
                this.getView().byId("deleteSysBtn").setVisible(true);
            } else {

            }
            var expModel = new sap.ui.model.json.JSONModel(descToExpanded);
            this.getView().setModel(expModel, "expModel");
            this.closeSysKeyFr();
        },
        onExpand: async function (ev) {
            //debugger
            if (!this.expandedTextFr) {
                this.expandedTextFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.expandedMsg"
                }).then(function (oDialog) {
                    this.expandedTextFr = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    if (ev.getSource().getId().includes("sysExpand")) {
                        //debugger
                        this.getView().getModel("expModel").setProperty("/exTxt", this.getView().byId("descTxtArea").getValue());
                    } else {
                        this.getView().getModel("expModel").setProperty("/exTxt", this.getView().byId("descTxtAreaPrompt").getValue());

                    }
                    this.getView().getModel("expModel").refresh();
                    oDialog.open();
                }.bind(this));
            } else {
                if (ev.getSource().getId().includes("sysExpand")) {
                    //debugger
                    this.getView().getModel("expModel").setProperty("/exTxt", this.getView().byId("descTxtArea").getValue());
                } else {
                    this.getView().getModel("expModel").setProperty("/exTxt", this.getView().byId("descTxtAreaPrompt").getValue());

                }
                this.getView().getModel("expModel").refresh();
                this.expandedTextFr.open(); // Reuse the existing instance
            }

        },
        onRefresh: function () {
            this.getView().byId("multiInputSystem").setValue("");
            this.getView().byId("multiInputSystem").setEditable(true);
            this.getView().byId("descTxtArea").setValue("");
            this.getView().byId("multiInputPrompt").setValue("");
            this.getView().byId("multiInputPrompt").setEditable(true);
            this.getView().byId("descTxtAreaPrompt").setValue("");
            this.getView().byId("docNameText").setVisible(false);
            this.getView().byId("viewDocBtn").setVisible(false);
            this.getView().byId("selDocList").setSelectedKey("");
            if (this.getView().getModel("expModel")) {
                this.getView().getModel("expModel").setProperty("/exTxt", "");
            } //debugger
            var historyMod = this.getOwnerComponent().getModel("historyModel");
            if (historyMod) {
                historyMod.oData = [];
                historyMod.refresh()
            }
            var aiMod = this.getOwnerComponent().getModel("airesponseDetailModel");
            if (aiMod) {
                aiMod.oData = {};
                aiMod.refresh()
            }
        },
        addKey: function (eveKey) {
            //debugger
            var keyConst = "";
            var scenarioSel = this.getView().byId("navigationList").getSelectedKey();
            if (eveKey.getSource().getId().includes("sysAdd")) {
                this.getView().byId("saveSysBtn").setVisible(true);
                this.getView().byId("deleteSysBtn").setVisible(true);
                this.getView().byId("addExBtn").setVisible(false);
                this.getView().byId("editSys").setVisible(false);
                this.getView().byId("descTxtArea").setValue("");
                switch (scenarioSel) {
                    case "bdPMO":
                        keyConst = "BusD_CG-DevCockpit_";
                        break;
                    case "usrCr":
                        keyConst = "UserS_CG-DevCockpit_";
                        break;
                    case "fcFSD":
                        keyConst = "FSCon_CG-DevCockpit_";
                        break;
                    case "osdTSD":
                        keyConst = "FsTs_CG-DevCockpit_";
                        break;
                    case "cdGen":
                        keyConst = "TsCod_CG-DevCockpit_";
                        break;
                    // case "tstocodeGit":
                    //      keyConst = "TsCodGit_CG-DevCockpit_";
                    //     break;
                    case "cdRem":
                        keyConst = "CodeR_CG-DevCockpit_";
                        break;
                    case "cdSum":
                        keyConst = "CodeS_CG-DevCockpit_";
                        break;
                }
                this.getView().byId("multiInputSystem").setValue(keyConst);
                this.getView().byId("multiInputSystem").setEnabled(true);
                this.getView().byId("descTxtArea").setEditable(true);
            } else {
                this.getView().byId("savePrm").setVisible(true);
                this.getView().byId("deletePrmBtn").setVisible(true);
                this.getView().byId("editPrm").setVisible(false);
                this.getView().byId("descTxtAreaPrompt").setValue("");
            }
        },
        deleteSysPrompt: function (eveBtn, btnID) {
            if (eveBtn.getSource().getId().includes("deleteSysBtn") || (btnID && btnID == "deleteSysBtn")) {
                this.getView().byId("saveSysBtn").setVisible(false);
                this.getView().byId("deleteSysBtn").setVisible(false);
                this.getView().byId("addExBtn").setVisible(true);
                this.getView().byId("editSys").setVisible(true);
                this.getView().byId("multiInputSystem").setValue("");
                this.getView().byId("descTxtArea").setValue("");
                this.getView().byId("descTxtArea").setEditable(false);
                this.getView().byId("multiInputSystem").setEnabled(true);
                this.getView().byId("editSys").setVisible(false);
            } else {
                this.getView().byId("savePrm").setVisible(false);
                this.getView().byId("deletePrmBtn").setVisible(false);
                this.getView().byId("editPrm").setVisible(false);
                this.getView().byId("multiInputPrompt").setValue("");
                this.getView().byId("multiInputPrompt").setEnabled(true);
                this.getView().byId("descTxtAreaPrompt").setEditable(false);
                this.getView().byId("descTxtAreaPrompt").setValue("");
            }
        },
        openSettings: async function () {
            this.getView().getModel("viewModel").setProperty("/isParamPopupOpen", true);
            this.getView().getModel("viewModel").setProperty("/isParamPopupEdited", false);
            if (!this.settingsFr) {
                this.settingsFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.Settings"
                }).then(function (oDialog) {
                    this.settingsFr = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {

                this.settingsFr.open(); // Reuse the existing instance
            }
        },
        handleSaveParameterPopUp: function (oEvent) {

            if (this.settingsFr) {
                this._savedTemperature = this.getView().getModel("viewModel").getProperty("/paramTemparture");
                this._savedTopP = this.getView().getModel("viewModel").getProperty("/paramParamTopP");
                this._maxResponse = this.getView().getModel("viewModel").getProperty("/paramMaxLength");
                this._freqPenalty = this.getView().getModel("viewModel").getProperty("/paramFreqP");
                this._prePenalty = this.getView().getModel("viewModel").getProperty("/paramPresenceP");
                this._contextHist = this.getView().getModel("viewModel").getProperty("/paramContextHist");

                this.closeSysKeyFr();
            } else {
                console.error("Failed to get the popover instance:", oError);
            };
        },
        settingsRefresh: function () {

            var oViewModel = this.getView().getModel("viewModel");
            oViewModel.setProperty("/comnPopUpModelParamTemp", 0.7);
            oViewModel.setProperty("/comnPopUpModelParamTopP", 0.95);
            oViewModel.setProperty("/comnPopUpModelParamMaxLength", 4000);
            oViewModel.setProperty("/comnPopUpModelParamFreqP", 0.1);
            oViewModel.setProperty("/comnPopUpModelParamPresenceP", 0.1);
            oViewModel.setProperty("/comnPopUpModelParamContextHist", 2);
            oViewModel.setProperty("/SelectedStopSequence", "None");
            oViewModel.setProperty("/TokenCount", 0);
            oViewModel.refresh(true);
        },
        onSystemPromptEdit: function () {
            //debugger
            this.getView().byId("descTxtArea").setEditable(true);
            this.getView().byId("saveSysBtn").setVisible(true);
            this.getView().byId("editSys").setVisible(false);
            this.getView().byId("multiInputSystem").setEnabled(false);
            this.getView().byId("deleteSysBtn").setVisible(true);
        },
        saveSys: function (ev) {
            this.getView().byId("descTxtArea").setEditable(false);
            this.getView().byId("multiInputSystem").setEnabled(false);
            this.getView().byId("saveSysBtn").setVisible(false);
            //this.getView().byId("editSys").setVisible(true); check with divya
            this.getView().byId("deleteSysBtn").setVisible(true);
            var scenarioSel = this.getView().byId("navigationList").getSelectedKey();
            var scenario = "";
            switch (scenarioSel) {
                case "bdPMO":
                    scenario = "BS";
                    break;
                case "usrCr":
                    scenario = "User";
                    break;
                case "fcFSD":
                    scenario = "fstoconf";
                    break;
                case "osdTSD":
                    scenario = "fstots";
                    break;
                case "cdGen":
                    scenario = "tstocode";
                    break;
                // case "tstocodeGit":
                //      keyConst = "TsCodGit_CG-DevCockpit_";
                //     break;
                case "cdRem":
                    scenario = "coderem";
                    break;
                case "cdSum":
                    scenario = "codesum";
                    break;
            }
            var sysName = this.getView().byId("multiInputSystem").getValue();
            var sysContent = this.getView().byId("descTxtArea").getValue();
            var systemKeyPayload = {
                "name": sysName,
                "version": "0.0.1",
                "scenario": scenario, //like BS, User, etc 
                "spec": {
                    "template": [
                        {
                            "role": "system",
                            "content": sysContent
                        }
                    ],
                    "defaults": {
                        "ProjectId": this._ProjectDetail,
                        "UserId": this._loggedInUser
                    }
                }
            };
            //debugger
            var sUrl = "/lm/promptTemplates";
            var that = this;
            $.ajax({
                url: sUrl,
                method: "POST",
                contentType: "application/json",
                data: JSON.stringify(systemKeyPayload),
                success: async function (data, status, xhr) {
                    //debugger
                    MessageBox.show(data.message);
                    that.getDataSysMsg();
                    that.deleteSysPrompt(ev, "deleteSysBtn");
                },
                error: function (jqXhr, textStatus, errorMessage) {
                    BusyIndicator.hide();
                    // sap.m.MessageBox.error(oBundle.getText("errContactITTeam"));
                }
            });
        },
        selChangeDoc: function (eveSelVal) {
            //debugger
            this.getView().byId("docNameText").setVisible(true);
            this.getView().byId("viewDocBtn").setVisible(true);
            var sFileName = eveSelVal.getParameters().selectedItem.getProperty("text");
            this.getView().byId("docNameText").setText(sFileName);
            var fileDets = {
                Key: eveSelVal.getParameters().selectedItem.getProperty("key"),
                Name: eveSelVal.getParameters().selectedItem.getProperty("text"),
                srcUrl: ""
            };
            var vector = 0;
            var sSelectedIconTab = this.selectedKeyFunct();

            var oModel = this.getView().getModel("appmodel");
            //var aFiles = oModel.getProperty("/aFiles");
            var oSelfile = this.getView().getModel("ObjectFileList").oData.find(function (file) {
                return file.Name === sFileName;
            });
            var oSelectedFile = oSelfile.Name;
            if (oSelectedFile) {
                var sFileType = oSelectedFile.fileType || "";
                var fileExtension = sFileName.split('.').pop().toLowerCase();
                BusyIndicator.show();
                var objectStoreUrl = `/cockpit/upload/Category=` + sSelectedIconTab + `/Project=` + this._ProjectDetail + `/Vector=` + vector;
                if (fileExtension === "docx") {
                    var data = {
                        url: objectStoreUrl
                    };

                    fetch('/cockpit/upload/Category=' + sSelectedIconTab + `/Project=` + this._ProjectDetail + `/Vector=` + vector, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(data)
                    })
                        .then(response => response.json())
                        .then(result => {
                            oModel.setProperty("/BSContent", result.fileContent);


                            BusyIndicator.hide();
                        })
                        .catch(error => {
                            BusyIndicator.hide();
                            sap.m.MessageBox.error(oBundle.getText("failedloaddoxc"));
                        });
                } else {
                    $.ajax({
                        url: objectStoreUrl,
                        type: "GET",
                        success: function (data) {
                            // oTextArea.setValue(data);
                            // oTextArea.setVisible(true);
                            //debugger
                            BusyIndicator.hide();
                        },
                        error: function () {
                            BusyIndicator.hide();
                            sap.m.MessageBox.error(oBundle.getText("failedLoadContent"));
                        }
                    });
                }
            } else {
                BusyIndicator.hide();
            }

            this.getView().getModel("fileViewModel").setData(fileDets);
            this.getView().getModel("fileViewModel").refresh();

        },
        viewDoc: async function () {
            if (!this.viewDocFr) {
                this.viewDocFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.ViewDocument"
                }).then(function (oDialog) {
                    this.viewDocFr = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    this.fileDisplay();
                    oDialog.open();
                }.bind(this));
            } else {
                this.viewDocFr.open(); // Reuse the existing instance
            }
        },
        fileDisplay: function () {
            //debugger
            var sSelectedIconTab = "BS";  //hardcoded
            var that = this;
            var oModel = this.getView().getModel("appmodel");

            var oKey = this.getView().getModel("fileViewModel").oData.Key;
            var oFile = this.getView().getModel("fileViewModel").oData.Name;
            var objectStoreUrl = `/cockpit/getFileDetails?key=${oKey}`;
            var fileExtension = oFile.split('.').pop().toLowerCase();
            var opdfpreview, oTextArea;
            $.ajax({
                url: objectStoreUrl,
                type: "GET",
                success: function (data) {
                    //debugger
                    that.executedOnce = false;
                    if (fileExtension === "txt") {
                        switch (sSelectedIconTab) {
                            case "BS":
                                oModel.setProperty("/BSContent", data);
                                break;
                            case "User":
                                oModel.setProperty("/UserContent", data);
                                break;
                            case "fstoconf":
                                oModel.setProperty("/fsconfContent", data);
                                break;
                            case "fstots":
                                oModel.setProperty("/fsContent", data);
                                break;
                            case "tstocode":
                                oModel.setProperty("/tsContent", data);
                                break;
                            case "tstocodeGit":
                                oModel.setProperty("/tsGitContent", data);
                                break;
                            case "coderem":
                                oModel.setProperty("/ECCContent", data);
                                break;
                            case "codesum":
                                oModel.setProperty("/CodeContent", data);
                                break;
                            default:
                                break;
                        }
                        BusyIndicator.hide();
                    } else if (fileExtension === "pdf") {
                        ////    opdfpreview.setSource(objectStoreUrl);
                        //debugger
                        that.getView().getModel("fileViewModel").setProperty("/srcUrl", "objectStoreUrl");
                        ///////////////////check
                        pdfjsLib.getDocument(objectStoreUrl).promise.then(function (pdf) {
                            var maxPages = pdf.numPages;
                            var countPromises = [];
                            for (var j = 1; j <= maxPages; j++) {
                                var pagePromise = pdf.getPage(j).then(function (page) {
                                    return page.getTextContent().then(function (textContent) {
                                        return textContent.items.map(function (item) {
                                            return item.str;
                                        }).join('');
                                    });
                                });
                                countPromises.push(pagePromise);
                            }

                            Promise.all(countPromises).then(function (pagesText) {
                                var pdfText = pagesText.join('');
                                switch (sSelectedIconTab) {
                                    case "BS":
                                        oModel.setProperty("/BSContent", pdfText);
                                        break;
                                    case "User":
                                        oModel.setProperty("/UserContent", pdfText);
                                        break;
                                    case "fstoconf":
                                        oModel.setProperty("/fsconfContent", pdfText);
                                        break;
                                    case "fstots":
                                        oModel.setProperty("/fsContent", pdfText);
                                        break;
                                    case "tstocode":
                                        oModel.setProperty("/tsContent", pdfText);
                                        break;
                                    case "tstocodeGit":
                                        oModel.setProperty("/tsGitContent", pdfText);
                                        break;
                                    case "coderem":
                                        oModel.setProperty("/ECCContent", pdfText);
                                        break;
                                    case "codesum":
                                        oModel.setProperty("/CodeContent", pdfText);
                                        break;
                                    default:
                                        break;
                                }
                                BusyIndicator.hide();
                            });
                        });
                    } else if (fileExtension === "docx") {
                        switch (sSelectedIconTab) {
                            case "BS":
                                oModel.setProperty("/BSContent", data);
                                break;
                            case "User":
                                oModel.setProperty("/UserContent", data);
                                break;
                            case "fstoconf":
                                oModel.setProperty("/fsconfContent", data);
                                break;
                            case "fstots":
                                oModel.setProperty("/fsContent", data);
                                break;
                            case "tstocode":
                                oModel.setProperty("/tsContent", data);
                                break;
                            case "tstocodeGit":
                                oModel.setProperty("/tsGitContent", data);
                                break;
                            case "coderem":
                                oModel.setProperty("/ECCContent", data);
                                break;
                            case "codesum":
                                oModel.setProperty("/CodeContent", data);
                                break;
                            default:
                                break;
                        }
                        BusyIndicator.hide();
                        var docxContent = data;
                        var data = {
                            url: objectStoreUrl
                        };
                    }
                }.bind(this),
                error: function (error) {
                    BusyIndicator.hide();
                }
            });

        },
        addPromptFr: async function (evePrm) {
            // var edDataPrompt = {
            //     chged: { "ifedit": "" }
            // };
            // if (evePrm.getSource().getId().includes("editPrm")) {
            //     this.getView().getModel("expModel").setProperty("/ifedit",false );
            // }
            // var promptAddEditable = new sap.ui.model.json.JSONModel(edDataPrompt);
            // this.getView().setModel(promptAddEditable, "promptAddEditable");
            var scenarioSel = this.getView().byId("navigationList").getSelectedKey();
            var userModel = this.getOwnerComponent().getModel("userInforModel");
            var fullname = userModel.getData().firstname + " " + userModel.getData().lastname;
            var scenario = "";
            switch (scenarioSel) {
                case "bdPMO":
                    scenario = "BS";
                    break;
                case "usrCr":
                    scenario = "User";
                    break;
                case "fcFSD":
                    scenario = "fstoconf";
                    break;
                case "osdTSD":
                    scenario = "fstots";
                    break;
                case "cdGen":
                    scenario = "tstocode";
                    break;
                // case "tstocodeGit":
                //      keyConst = "TsCodGit_CG-DevCockpit_";
                //     break;
                case "cdRem":
                    scenario = "coderem";
                    break;
                case "cdSum":
                    scenario = "codesum";
                    break;
                case "tutKey":
                    scenario = "tut";
                    break;
            };
            var promptAdd = {
                "name": "", // promptid 
                "version": "0.0.1",
                "scenario": scenario, //category 
                "spec": {
                    "template": [
                        {
                            "role": "user",
                            "content": ""
                        }
                    ],
                    "defaults": {
                        "UserId": this._loggedInUser,
                        "ProjectId": this._ProjectDetail
                    }
                },
                "additionalInfo": {
                    "msgType": "Prompt",
                    "updBy": fullname
                }
            };
            var savePrmModel = new sap.ui.model.json.JSONModel(promptAdd);
            this.getView().setModel(savePrmModel, "savePrmModel");
            if (!this.addPromptFrag) {
                this.addPromptFrag = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.AddPrompt"
                }).then(function (oDialog) {
                    this.addPromptFrag = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {
                this.addPromptFrag.open(); // Reuse the existing instance
            }
        },
        editPrompt: function () {
            this.getView().byId("savePrm").setVisible(true);
            this.getView().byId("descTxtAreaPrompt").setEditable(true);
            this.getView().byId("editPrm").setVisible(false);
            this.getView().byId("deletePrmBtn").setVisible(true);
        },
        savePrompt: function (ev) {
            this.getView().byId("savePrm").setVisible(false);
            this.closeSysKeyFr();
            this.getView().byId("multiInputPrompt").setEnabled(true);
            this.getView().byId("descTxtAreaPrompt").setEditable(false);
            this.getView().byId("deletePrmBtn").setVisible(true);
            //this.getView().byId("editPrm").setVisible(true); check with divya

            // var promptName = this.getView().byId("multiInputPrompt").getValue();
            var promptContent = this.getView().byId("descTxtAreaPrompt").getValue();
            delete this.getView().getModel("savePrmModel").oData.additionalInfo;
            // this.getView().getModel("savePrmModel").oData.spec.content = promptContent;
            var promptPayload1 = this.getView().getModel("savePrmModel").oData;
            //debugger
            var sUrl = "/lm/promptTemplates";
            var that = this;
            $.ajax({
                url: sUrl,
                method: "POST",
                contentType: "application/json",
                data: JSON.stringify(promptPayload1),
                success: async function (data, status, xhr) {
                    //debugger
                    MessageBox.show(data.message);
                    that.getDataSysMsg();

                    that.deleteSysPrompt(ev, "deletePrmBtn");
                },
                error: function (jqXhr, textStatus, errorMessage) {
                    BusyIndicator.hide();
                    // sap.m.MessageBox.error(oBundle.getText("errContactITTeam"));
                }
            });
        },
        savePromptFr: function () {
            /////not in use////
            this.getView().byId("multiInputPrompt").setEnabled(false);
            this.getView().byId("descTxtAreaPrompt").setEditable(false);
            this.getView().byId("deletePrmBtn").setVisible(true);
            this.getView().byId("editPrm").setVisible(true);
        },

        //binding system key
        getDataSysMsg: function () {
            var that = this;
            var scenarioSel = this.getView().byId("navigationList").getSelectedKey();
            var sUrl = "/lm/promptTemplates";
            var newUrl = "";
            switch (scenarioSel) {
                case "bdPMO":
                    newUrl = sUrl + "?scenario=BS&version=0.0.1";
                    break;
                case "usrCr":
                    newUrl = sUrl + "?scenario=User&version=0.0.1";
                    break;
                case "fcFSD":
                    newUrl = sUrl + "?scenario=fstoconf&version=0.0.1";
                    break;
                case "osdTSD":
                    newUrl = sUrl + "?scenario=fstots&version=0.0.1";
                    break;
                case "cdGen":
                    newUrl = sUrl + "?scenario=tstocode&version=0.0.1";
                    break;
                // case "tstocodeGit":
                //      newUrl = sUrl + "?scenario=tstocodeGit&version=0.0.1";
                //     break;
                case "cdRem":
                    newUrl = sUrl + "?scenario=coderem&version=0.0.1";
                    break;
                case "cdSum":
                    newUrl = sUrl + "?scenario=codesum&version=0.0.1";
                    break;
            }
            //debugger
            return new Promise(function (resolve, reject) {
                $.ajax({
                    url: newUrl,
                    method: "GET",
                    success: function (data) {
                        //debugger

                        if (data && data.resources && data.resources.length > 0) {

                            var BSData = [];
                            // UserData = [], fstoconfData = [], fstotsData = [],
                            //     tstocodeData = [], tstocodeGitData = [], coderemData = [], codesumData = [];

                            var fetchDetails = data.resources.map(function (resource) {
                                return $.ajax({
                                    url: `/lm/promptTemplates/${resource.id}`,
                                    method: "GET",
                                    headers: that.defaultHeaders
                                }).then(function (response) {
                                    if (response && response.spec && Array.isArray(response.spec.template)) {
                                        response.spec.template.forEach(function (templateItem) {
                                            if (templateItem.role === "system" && templateItem.content) {
                                                that.getView().getModel("switchTempModel").setProperty("/roleofTemplate", "system");
                                                BSData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                // switch (resource.scenario) {
                                                //     case "BS":
                                                //         BSData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                //         break;
                                                //     case "User":
                                                //         UserData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                //         break;
                                                //     case "fstoconf":
                                                //         fstoconfData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                //         break;
                                                //     case "fstots":
                                                //         fstotsData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                //         break;
                                                //     case "tstocode":
                                                //         tstocodeData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                //         break;
                                                //     case "tstocodeGit":
                                                //         tstocodeGitData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                //         break;
                                                //     case "coderem":
                                                //         coderemData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                //         break;
                                                //     case "codesum":
                                                //         codesumData.push({ PROMPTID: resource.id, PROMPT_TEMPLATE: templateItem.content, NAME: resource.name });
                                                //         break;
                                                // }
                                            }
                                        });
                                    }
                                });
                            });

                            Promise.all(fetchDetails).then(function () {
                                Utility.initializeModel(that.getView(), "BSData", { messages: BSData });
                                // switch (that.getView().byId("navigationList").getSelectedKey()) {
                                //     case "bdPMO":
                                //         Utility.initializeModel(that.getView(), "BSData", { messages: BSData });
                                //         break;
                                // case "usrCr":
                                //     Utility.initializeModel(that.getView(), "BSData", { messages: UserData });
                                //     break;
                                // case "fcFSD":
                                //     Utility.initializeModel(that.getView(), "BSData", { messages: fstoconfData });
                                //     break;
                                // case "osdTSD":
                                //     Utility.initializeModel(that.getView(), "BSData", { messages: fstotsData });
                                //     break;
                                // case "cdGen":
                                //     Utility.initializeModel(that.getView(), "BSData", { messages: tstocodeData });
                                //     break;
                                // case "cdRem":
                                //     Utility.initializeModel(that.getView(), "BSData", { messages: coderemData });
                                //     break;
                                // case "cdSum":
                                //     Utility.initializeModel(that.getView(), "BSData", { messages: codesumData });
                                //     break;
                                // }
                                // Utility.initializeModel(that.getView(), "BSData", { messages: BSData });
                                // Utility.initializeModel(that.getView(), "UserData", { messages: UserData });
                                // Utility.initializeModel(that.getView(), "fstoconfData", { messages: fstoconfData });
                                // Utility.initializeModel(that.getView(), "fstotsData", { messages: fstotsData });
                                // Utility.initializeModel(that.getView(), "tstocodeData", { messages: tstocodeData });
                                ///missing info      Utility.initializeModel(that.getView(), "tstocodeGitData", { messages: tstocodeGitData });
                                // Utility.initializeModel(that.getView(), "coderemData", { messages: coderemData });
                                // Utility.initializeModel(that.getView(), "codesumData", { messages: codesumData });

                                resolve(data);
                            }).catch(function (error) {
                                console.error("Error fetching system prompt details:", error);
                                reject(error);
                            });
                        } else {
                            resolve(null);
                            MessageBox.information(oBundle.getText("dataEmpty"));
                        }
                    },
                    error: function (error) {
                        reject(error);
                    }
                });
            });
        },
        ////prompt data binding
        getDataPromptMsg: function () {
            var that = this;
            var oBundle = this.getView().getModel("i18n").getResourceBundle();
            var scenarioSel = this.getView().byId("navigationList").getSelectedKey();
            var sUrl = "/lm/promptTemplates";
            var newUrl = "";
            switch (scenarioSel) {
                case "bdPMO":
                    newUrl = sUrl + "?scenario=BS&version=0.0.1";
                    break;
                case "usrCr":
                    newUrl = sUrl + "?scenario=User&version=0.0.1";
                    break;
                case "fcFSD":
                    newUrl = sUrl + "?scenario=fstoconf&version=0.0.1";
                    break;
                case "osdTSD":
                    newUrl = sUrl + "?scenario=fstots&version=0.0.1";
                    break;
                case "cdGen":
                    newUrl = sUrl + "?scenario=tstocode&version=0.0.1";
                    break;
                // case "tstocodeGit":
                //      newUrl = sUrl + "?scenario=tstocodeGit&version=0.0.1";
                //     break;
                case "cdRem":
                    newUrl = sUrl + "?scenario=coderem&version=0.0.1";
                    break;
                case "cdSum":
                    newUrl = sUrl + "?scenario=codesum&version=0.0.1";
                    break;
            }
            //debugger
            return new Promise(function (resolve, reject) {
                $.ajax({
                    url: newUrl,
                    method: "GET",
                    success: function (data) {
                        if (data && data.resources && data.resources.length > 0) {
                            var allUserPrompts = [];

                            var fetchDetails = data.resources.map(function (resource) {
                                return $.ajax({
                                    url: `/lm/promptTemplates/${resource.id}`,
                                    method: "GET",
                                    headers: that.defaultHeaders
                                }).then(function (response) {
                                    if (response && response.spec && Array.isArray(response.spec.template)) {
                                        response.spec.template.forEach(function (templateItem) {
                                            if (templateItem.role === "user" && templateItem.content) {
                                                that.getView().getModel("switchTempModel").setProperty("/roleofTemplate", "user");
                                                allUserPrompts.push({
                                                    PROMPTID: resource.id,
                                                    PROMPT_TEMPLATE: templateItem.content,
                                                    NAME: resource.name,
                                                    SCENARIO: resource.scenario
                                                });
                                            }
                                        });
                                    }
                                });
                            });

                            Promise.all(fetchDetails).then(function () {
                                var BSPromptData = allUserPrompts;
                                // var BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "BS");
                                // switch (that.getView().byId("navigationList").getSelectedKey()) {
                                //     case "bdPMO":
                                //         BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "BS");
                                //         break;
                                //     case "usrCr":
                                //         BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "User");
                                //         break;
                                //     case "fcFSD":
                                //         BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "fstoconf");
                                //         break;
                                //     case "osdTSD":
                                //         BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "fstots");
                                //         break;
                                //     case "cdGen":
                                //         BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "tstocode");
                                //         break;
                                //     case "cdRem":
                                //         BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "coderem");
                                //         break;
                                //     case "cdSum":
                                //         BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "codesum");
                                //         break;
                                // }
                                // var BSPromptData = allUserPrompts.filter(item => item.SCENARIO === "BS");
                                // var UserPromptData = allUserPrompts.filter(item => item.SCENARIO === "User");
                                // var fstoconfPromptData = allUserPrompts.filter(item => item.SCENARIO === "fstoconf");
                                // var fstotsPromptData = allUserPrompts.filter(item => item.SCENARIO === "fstots");
                                // var tstocodePromptData = allUserPrompts.filter(item => item.SCENARIO === "tstocode");
                                // var tstocodeGitPromptData = allUserPrompts.filter(item => item.SCENARIO === "tstocodeGit");
                                // var coderemPromptData = allUserPrompts.filter(item => item.SCENARIO === "coderem");
                                // var codesumPromptData = allUserPrompts.filter(item => item.SCENARIO === "codesum");

                                Utility.initializePromptModels(that.getView(), "BSPromptData", BSPromptData);
                                // Utility.initializePromptModels(that.getView(), "UserPromptData", UserPromptData);
                                // Utility.initializePromptModels(that.getView(), "fstoconfPromptData", fstoconfPromptData);
                                // Utility.initializePromptModels(that.getView(), "fstotsPromptData", fstotsPromptData);
                                // Utility.initializePromptModels(that.getView(), "tstocodePromptData", tstocodePromptData);
                                // Utility.initializePromptModels(that.getView(), "tstocodeGitPromptData", tstocodeGitPromptData);
                                // Utility.initializePromptModels(that.getView(), "coderemPromptData", coderemPromptData);
                                // Utility.initializePromptModels(that.getView(), "codesumPromptData", codesumPromptData);

                                ///above testing commented

                                // var oResponseModel = that.getView().getModel("responseModel");
                                // var aBSMessages = Utility.getSystemMessage(that.getView(), "BSSysMsg");
                                // var aUserMessages = Utility.getSystemMessage(that.getView(), "UserStorySysMsg");
                                // var aFsconfMessages = Utility.getSystemMessage(that.getView(), "fsconfSysMsg");
                                // var aFsMessages = Utility.getSystemMessage(that.getView(), "fsSysMsg");
                                // var aTsMessages = Utility.getSystemMessage(that.getView(), "tsSysMsg");
                                // var aTsGitMessages = Utility.getSystemMessage(that.getView(), "tsGitSysMsg");
                                // var aECCCodeMessages = Utility.getSystemMessage(that.getView(), "coderemSysMsg");
                                // var aCodeMessages = Utility.getSystemMessage(that.getView(), "codesumSysMsg");

                                // var aAtcMessages = [{
                                //     "role": "system",
                                //     "content": that.getView().getModel("appmodel").getProperty("/atcSystemMessage")
                                // }];

                                // oResponseModel.setProperty("/BSThread", aBSMessages);
                                // oResponseModel.setProperty("/UserThread", aUserMessages);
                                // oResponseModel.setProperty("/fsconfThread", aFsconfMessages);
                                // oResponseModel.setProperty("/fsThread", aFsMessages);
                                // oResponseModel.setProperty("/tsThread", aTsMessages);
                                // oResponseModel.setProperty("/tsGitThread", aTsGitMessages);
                                // oResponseModel.setProperty("/ECCCodeThread", aECCCodeMessages);
                                // oResponseModel.setProperty("/codeThread", aCodeMessages);
                                // oResponseModel.setProperty("/atcThread", aAtcMessages);

                                resolve(data);
                            }).catch(function (error) {
                                console.error("Error fetching user prompt details:", error);
                                reject(error);
                            });
                        } else {
                            resolve(null);
                            MessageBox.information(oBundle.getText("dataEmpty"));
                        }
                    },
                    error: function (error) {
                        reject(error);
                    }
                });
            });
        },
        onTableExport: function (eveTable) {
            //debugger
            // if (!this._oTable) {
            // 	this._oTable = this.byId("exportTable");
            // }
            var toHide = this.getView().getModel("switchFragments").getProperty("/frg/frName");
            var oTable = eveTable.getSource().getParent().getParent().mAggregations;
            var aCols = [];
            for (var i = 0; i < oTable.columns.length; i++) {
                aCols.push({
                    label: oTable.columns[i].mAggregations.header.mProperties.text,
                    property: oTable.columns[i].mAggregations.header.mProperties.text,
                    type: String,
                });
            }
            aCols.map((unit) => {
                if (unit.property == "User Name") {
                    unit.property = "USERNAME";
                } else if (unit.property == "Email") {
                    unit.property = "EMAIL_ID";
                }
                else if (unit.property == "Project") {
                    unit.property = "project";
                }
                else if (unit.property == "Date") {
                    unit.property = "date";
                }
                else if (unit.property == "Total Duration") {
                    unit.property = "totalDuration";
                }
                else if (unit.property == "Token Used") {
                    unit.property = "totalTokensConsumed";
                }
                else if (unit.property == "No. of Session") {
                    unit.property = "totalSessions";
                }
                else if (unit.property == "Model Token") {
                    unit.property = "modelData"; //newly created
                }
                return unit;
            });
            var newaCols = [];
            //debugger
            if (toHide == "user") {
                //debugger
                newaCols = aCols.filter(item => (item.property !== "USERNAME" && item.property !== "EMAIL_ID"));
            } else if (toHide == "admin") {
                newaCols = aCols;
            } else if (toHide == "knowlB") {
                //debugger
            }
            var oRowBinding = this.getView().getModel("UserloginModel").oData;
            //debugger
            var modelconcat = "";
            for (var i = 0; i < oRowBinding.length; i++) {
                for (var j = 0; j < oRowBinding[i].models.length; j++) {

                    if (oRowBinding[i].models[j].model_name == null) {
                        modelconcat = "0";
                    } if (oRowBinding[i].models[j].model_name !== null) {
                        var abc = oRowBinding[i].models[j].model_name + "-" + oRowBinding[i].models[j].tokens_used;
                        modelconcat = modelconcat + "," + abc;
                    }
                } oRowBinding[i]["modelData"] = modelconcat;
            }
            //debugger
            const oSettings = {
                workbook: {
                    columns: newaCols,
                    hierarchyLevel: "Level"
                },
                dataSource: oRowBinding,
                fileName: "User List Log.xlsx",
                worker: false // We need to disable worker because we are using a MockServer as OData Service
            };

            const oSheet = new Spreadsheet(oSettings);
            oSheet.build().finally(function () {
                oSheet.destroy();
            });
        },
        onGo: function () {
            this.MergeButtonTest();
        },
        onGo2: function () {
            //debugger
            var displayAiPanel = "displayAI";
            //debugger
            BusyIndicator.show();
            this.forTokenML();
            var selectedAI = this.getView().byId("selModel").getSelectedItem().mProperties.text;
            this.oRouter.navTo("DetailDetail", { dispKey: displayAiPanel, aimodel: selectedAI, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });
            var that = this;

            var oQuestionAI;
            var oFileUploader;
            var sInputFieldId = "";
            var aMessages;
            var oResponseModel = this.getView().getModel("responseModel");
            // var oBundle = this.getView().getModel("i18n").getResourceBundle();

            // if (!this.isSystemSaved) {
            //     MessageBox.warning(oBundle.getText("mandatorySysMsg"));
            //     switch (sSelectedIconTab) {
            //         case "BS":
            //             oQuestionAI = this.getView().byId("BSQuestion").getValue();
            //             oFileUploader = this.byId("BSfileUploader");
            //             sInputFieldId = "fileContentBSTextArea";
            //             aMessages = oResponseModel.getProperty("/BSThread");
            //             break;

            //         case "User":
            //             oQuestionAI = this.getView().byId("UserStoryQuestion").getValue();
            //             oFileUploader = this.byId("UserStoryfileUploader");
            //             sInputFieldId = "fileContentUserStoryTextArea";
            //             aMessages = oResponseModel.getProperty("/UserThread");
            //             break;
            //         case "fstoconf":
            //             oQuestionAI = this.getView().byId("fsconfQuestion").getValue();
            //             oFileUploader = this.byId("fstofunconfileUploader");
            //             sInputFieldId = "fileContentFsconfTextArea";
            //             aMessages = oResponseModel.getProperty("/fsconfThread");
            //             break;
            //         case "fstots":
            //             oQuestionAI = this.getView().byId("fstotsQuestion").getValue();
            //             oFileUploader = this.byId("fsdToTsdfileUploader");
            //             sInputFieldId = "fileContentFsTextArea";
            //             aMessages = oResponseModel.getProperty("/fsThread");
            //             break;

            //         case "tstocode":
            //             oQuestionAI = this.getView().byId("tstocodeQuestion").getValue();
            //             oFileUploader = this.byId("tsdtocodefileUploader");
            //             sInputFieldId = "fileContentTsTextArea";
            //             aMessages = oResponseModel.getProperty("/tsThread");
            //             break;

            //         case "tstocodeGit":
            //             oQuestionAI = this.getView().byId("tstocodeGitQuestion").getValue();
            //             oFileUploader = this.byId("tsdtocodeGitfileUploader");
            //             sInputFieldId = "fileContentTsGitTextArea";
            //             aMessages = oResponseModel.getProperty("/tsGitThread");
            //             break;

            //         case "coderem":
            //             oQuestionAI = this.getView().byId("eccCodeQuestion").getValue();
            //             oFileUploader = this.byId("codeRemediationFileUploader");
            //             sInputFieldId = "fileECCContentTextArea";
            //             aMessages = oResponseModel.getProperty("/ECCCodeThread");
            //             break;

            //         case "codesum":
            //             oQuestionAI = this.getView().byId("codeSumQuestion").getValue();
            //             oFileUploader = this.byId("codeSummaryFileUploader");
            //             sInputFieldId = "fileCodeContentTextArea";
            //             aMessages = oResponseModel.getProperty("/codeThread");
            //             break;
            //         default:
            //             break;
            //     }
            //     var aFiles = oFileUploader.oFileUpload.files;
            //     var _this = this;

            //     if (_this.executedOnce) {
            //         this.reUploadContentResponse();
            //     } else if (!_this.executedOnce && (!aFiles || aFiles.length !== 0)) {
            //         if (aFiles[0].type === "image/png" || aFiles[0].type === "image/jpeg") {
            //             this.onImageUpload();
            //             _this.executedOnce = true;
            //         } else {
            //             this.uploadContentResponse();
            //             _this.executedOnce = true;
            //         }
            //     } else if (_this.executedOnce === false) {
            //         this.handleUploadContentPress();
            //         _this.executedOnce = true;
            //     }
            //     this.getObjectStoreFile();
            // }
            // var oResponseModel = this.getView().getModel("responseModel");
            // oResponseModel.setProperty("/selectedPromptId", "");
            // oResponseModel.setProperty("/originalPrompt", "");

        },
        onImageUpload: async function () {
            var oFileUploader;
            var aMessages = [];
            var oResponseModel = this.getView().getModel("responseModel");
            var sSelectedIconTab = this.selectedKeyFunct();
            var oFileUploader = this.getView().byId("fileUploader1");
            var aMessages = [];
            var oResponseModel = this.getView().getModel("responseModel");
            var oBundle = this.getView().getModel("i18n").getResourceBundle();
            var _this = this;
            var oToken;
            var usedToken;

            // var tabConfig = Utility.handleTabApiConfigDynamic({
            //     tabKey: sSelectedIconTab,
            //     view: this.getView(),
            //     sUrl: this.sUrl,
            //     sApiUrl: this.sApiUrl
            // });
            var aMsgContentSystemKey = this.getView().byId("multiInputSystem").getValue();
            var aMsgContentSystemDesc = this.getView().byId("descTxtArea").getValue();
            var promptMsgData = this.getView().byId("descTxtAreaPrompt").getValue();
            var aiSelected = that.getView().byId("selModel").getSelectedKey();
            var aiModelName = that.getView().byId("selModel").getValue();
            var apiUrl = Utility.getApiUrl(aiModelName, aiSelected, this.sApiUrl);
            //debugger

            var aMessages = [
                {
                    "role": "system",
                    "content": aMsgContentSystemDesc
                }];
            ////var aMessages = view.getModel("responseModel").getProperty(threadPath);

            var oModel = this.getView().getModel("TokenLimit");
            var _this = this;
            var oViewModel = this.getView().getModel("viewModel");
            var payload = Utility.createPayloadBasedOnModel(aiModelName, aMessages, oViewModel, this);
            var payloadNonStream = Utility.createPayloadBasedOnModelNonStream(aiModelName, aMessages, oViewModel, this);


            BusyIndicator.show();
            try {

                const response = await fetch(apiUrl, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...this.defaultHeaders
                    },
                    body: JSON.stringify(payload)
                });
                //debugger
                const reader = response.body.getReader();
                const decoder = new TextDecoder("utf-8");
                const sResponseChunks = [];
                let buffer = "";
                let result = '';
                while (true) {

                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });

                    const parts = buffer.split("\n\n");
                    buffer = parts.pop(); // keep last incomplete part

                    for (const part of parts) {
                        if (part.trim().startsWith('data: ')) {
                            const data = part.replace('data: ', '').trim();
                            if (data === '[DONE]') {
                                break;
                            }
                            try {

                                const json = JSON.parse(data);
                                const deltaText = json.choices?.[0]?.delta?.content;


                                if (deltaText) {
                                    result += deltaText;

                                    that.getOwnerComponent().getModel("airesponseDetailModel").setProperty("/resp", result);

                                    finalText = finalText.concat(result, "");
                                    sResponseChunks.push({
                                        role: 'assistant',
                                        content: deltaText
                                    });
                                    BusyIndicator.hide();
                                }
                            } catch (err) {
                                console.error('Stream parse error:', err);
                                BusyIndicator.hide();
                            }
                        }
                        else if (part.trim().startsWith('{')) {
                            var json = JSON.parse(part.slice(0, part.indexOf('}') + 1));

                            var token = json.token;
                            var citationsData = json.citations;
                        }

                    }
                }

                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();

                const sSelectedIconTab = this.selectedKeyFunct();
                const oResponseModel = this.getView().getModel("responseModel");
                ///commenting history for testing
                // const { message: oResMsg, usedTokens: oUsedToken, rawText: sResponse } =
                //     //    await Utility.processAPIResponse(this, response, apiModelName, busyDialog);
                //     await Utility.processAPIResponse(this, payloadNonStream, response, aiModelName, busyDialog, apiUrl, reader);

                //debugger
                const tokenData = oModel.getProperty(`/${sSelectedIconTab}/${aiModelName}`);

                if (tokenData) {
                    oToken = tokenData.TotalToken || 0;
                    usedToken = tokenData.UsageToken || 0;
                }

                var priceText = "Token Limit : " + oUsedToken + " / " + oToken;
                var oUsage;

                // Utility.handleTabResponseUpdateDynamic({
                //     tabKey: sSelectedIconTab,
                //     sResponse,
                //     oResMsg,
                //     oResponseModel,
                //     context: this,
                //     priceText,
                //     busyDialog,
                //     promptMsgData
                // });
                // this.sendTokenUsageLog(oUsedToken);
                var keytoSend = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                var aiModelName = that.getView().byId("selModel").getValue();
                that.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: aiModelName, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });


            } catch (error) {
                sap.m.MessageBox.error(oBundle.getText("errorAzureAPI"));
                console.error("Fetch error:", error);
            } finally {
                BusyIndicator.hide();
            }

        },
        forTokenML: async function () {

            var that = this;
            let oToken, usedToken;
            BusyIndicator.show();
            const oViewModel = this.getView().getModel("viewModel");

            //var apiUrl = `/deployments/${baseUrl}/chat/completions?api-version=${sApiUrl}`;
            //var apiURL2 = `/deployments/${selectedKey}/chat/completions?api-version=${sApiUrl}`;
            var aMsgContentSystemKey = this.getView().byId("multiInputSystem").getValue();
            var aMsgContentSystemDesc = this.getView().byId("descTxtArea").getValue();

            var promptMsgData = this.getView().byId("descTxtAreaPrompt").getValue();

            var aMessages = [
                {
                    "role": "system",
                    "content": aMsgContentSystemDesc
                },
                {
                    "role": "user",
                    "content": promptMsgData
                }
            ];

            // var payload = {
            //     frequency_penalty: 0.1,
            //     presence_penalty: 0.1,
            //     messages: aMessages,
            //     temperature: 0.7,
            //     top_p: 0.95,
            //     max_completion_tokens: 15384,
            //     stop: null,
            //     stream: true
            // };

            var finalText = "";
            var aiSelected = that.getView().byId("selModel").getSelectedKey();
            var aiModelName = that.getView().byId("selModel").getValue();

            var payload1 = Utility.createPayloadBasedOnModel(aiModelName, aMessages, oViewModel, this);

            var histPayload = Utility.createPayloadBasedOnModelNonStream(aiModelName, aMessages, oViewModel, this);
            var apiurl3 = "/deployments/" + aiSelected + "/chat/completions?api-version=" + this.sApiUrl;
            var apiUrl4 = Utility.getApiUrl(aiModelName, aiSelected, this.sApiUrl);

            //debugger

            this.onToggle();
            try {

                const response = await fetch(apiUrl4, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...this.defaultHeaders
                    },
                    body: JSON.stringify(payload1)
                });
                //debugger
                that.historyCall(histPayload, apiUrl4, aiModelName);
                // that.getView().getModel("historyModel").refresh();
                const reader = response.body.getReader();
                const decoder = new TextDecoder("utf-8");
                const sResponseChunks = [];
                let buffer = "";
                let result = '';
                while (true) {

                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });

                    const parts = buffer.split("\n\n");
                    buffer = parts.pop(); // keep last incomplete part

                    for (const part of parts) {
                        if (part.trim().startsWith('data: ')) {
                            const data = part.replace('data: ', '').trim();
                            if (data === '[DONE]') {
                                break;
                            }
                            try {

                                const json = JSON.parse(data);
                                const deltaText = json.choices?.[0]?.delta?.content;


                                if (deltaText) {
                                    result += deltaText;

                                    that.getOwnerComponent().getModel("airesponseDetailModel").setProperty("/resp", result);

                                    finalText = finalText.concat(result, "");
                                    sResponseChunks.push({
                                        role: 'assistant',
                                        content: deltaText
                                    });
                                    BusyIndicator.hide();
                                }
                            } catch (err) {
                                console.error('Stream parse error:', err);
                                BusyIndicator.hide();
                            }
                        }
                        else if (part.trim().startsWith('{')) {
                            var json = JSON.parse(part.slice(0, part.indexOf('}') + 1));

                            var token = json.token;
                            var citationsData = json.citations;
                        }

                    }
                    //      const tokenData = oTokenModel.getProperty(`/${sSelectedIconTab}/${apiModelText}`);

                    // if (tokenData) {
                    //     oToken = tokenData.TotalToken || 0;
                    //     usedToken = tokenData.UsageToken || 0;
                    // }

                    // var priceText = "Token Limit : " + token + " / " + oToken;
                    // oUsage.setText(priceText);
                    // that.sendTokenUsageLog(token);
                    //debugger
                    // that.getView().getModel("historyModel").getData().push({
                    //     promptHistory: that.getView().byId("descTxtAreaPrompt").getValue(),
                    //     aiResponseHistory: sResponseChunks.
                    // });
                    //  that.getView().getModel("historyModel").setProperty("/aiResponseHistory",result);
                    //   that.getView().getModel("historyModel").setProperty("/promptHistory",that.getView().byId("descTxtAreaPrompt").getValue());



                    // MessageBox.information("Rag response was success!");
                }

            }
            catch (error) {
                MessageBox.show(error);
                BusyIndicator.hide();

            } finally {

                BusyIndicator.hide();
            }
        },
        historyCall: async function (histPayload, sameApi, apiModelName) {
            //debugger
            var that = this;
            BusyIndicator.show();
            try {

                const response = await fetch(sameApi, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...this.defaultHeaders
                    },
                    body: JSON.stringify(histPayload)
                });
                //debugger
                const busyDialog = new sap.m.BusyDialog();
                // const { message: oResMsg, usedTokens: oUsedToken, rawText: sResponse } =await Utility.processAPIResponse(this, histPayload, response, apiModelName, busyDialog, sameApi);
                //debugger
                const reader = response.body.getReader();
                const decoder = new TextDecoder("utf-8");
                const sResponseChunks = [];
                let buffer = "";
                let result = '';
                while (true) {

                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: false });
                    //debugger
                    var parsedData = JSON.parse(buffer);
                    const parts = parsedData.choices[0].message.content.split("\n\n");
                    //buffer = parts.pop(); // keep last incomplete part
                    //debugger
                    var finalarr = [];
                    for (const part of parts) {
                        finalarr.push(part.replace("\n", ""));
                        if (part.trim().startsWith('{')) {
                            var json = JSON.parse(part.slice(0, part.indexOf('}') + 1));

                            // var token = json.token;
                            // var citationsData = json.citations;
                        }

                    }
                    var prmResp = that.getView().byId("descTxtAreaPrompt").getValue();

                    var finalHistResp = finalarr.join(" ");
                    var histData = {
                        promptHistory: prmResp,
                        aiResponseHistory: finalHistResp
                    };
                    that.getOwnerComponent().getModel("historyModel").oData.push(histData);
                    that.getOwnerComponent().getModel("historyModel").refresh();
                    // const tokenData = oTokenModel.getProperty(`/${sSelectedIconTab}/${apiModelText}`);

                    // if (tokenData) {
                    //     oToken = tokenData.TotalToken || 0;
                    //     usedToken = tokenData.UsageToken || 0;
                    // }

                    // var priceText = "Token Limit : " + token + " / " + oToken;
                    // oUsage.setText(priceText);
                    // that.sendTokenUsageLog(token);
                    //debugger



                    BusyIndicator.hide();
                    // MessageBox.information("Rag response was success!");
                }
            }
            catch (error) {
                MessageBox.show(error);
                BusyIndicator.hide();

            } finally {
                BusyIndicator.hide();
            }
        },
        onSystemSelect: function (oeveS) {
            //debugger
            // var oSelectedItem = oeveS.getParameter("selectedItem");
            // if (!oSelectedItem) return;
            var that = this;
            //this.getView().getModel("historyModel").setData([]);
            that.getOwnerComponent().getModel("historyModel").refresh();
            this.getView().byId("multiInputSystem").setValue(oeveS.getSource().getProperty("title"));
            this.getView().byId("descTxtArea").setValue(oeveS.getSource().getProperty("description"));
            var descToExpanded = { exTxt: oeveS.getSource().getProperty("description") };
            var expModel = new sap.ui.model.json.JSONModel(descToExpanded);
            this.getView().setModel(expModel, "expModel");
            this.isSystemSaved = true;

            this.closeSysKeyFr();
            var cfg = {};
            switch (this.getView().byId("navigationList").getSelectedKey()) {
                case "bdPMO":
                    cfg = {
                        modelName: "BSData",
                        responsePath: "/BSThread",
                        viewModelPath: "/BS",
                        selectedMsgProp: "/selectedMsg",
                        textAreaId: "BSTextArea",
                        inputId: "BSSysMsg",
                        promptId: "BSprompt",
                        questionId: "BSQuestion",
                        saveBtnId: "BSSaveBtn",
                        infoLabelId: "BSInfoLabel",
                        editBtnId: "BSedit",
                        initialFlag: "BSinitialSysMsg",
                        initialKey: "intialSysMsgBS"
                    };
                    break;
                case "usrCr":
                    cfg = {
                        modelName: "UserData",
                        responsePath: "/UserThread",
                        viewModelPath: "/UserStory",
                        selectedMsgProp: "/selectedMsg",
                        textAreaId: "UserStorySysTextArea",
                        inputId: "UserStorySysMsg",
                        promptId: "UserStoryprompt",
                        questionId: "UserStoryQuestion",
                        saveBtnId: "UserStorySaveBtn",
                        infoLabelId: "UserStoryInfoLabel",
                        editBtnId: "UserStoryedit",
                        initialFlag: "UserinitialSysMsg",
                        initialKey: "intialSysMsgUser",
                        clearVBoxId: "excelContentUserStory"
                    };
                    break;
                case "fcFSD":
                    cfg = {
                        modelName: "fstoconfData",
                        responsePath: "/fsconfThread",
                        viewModelPath: "/FsToConf",
                        selectedMsgProp: "/selectedMsg",
                        textAreaId: "FsConfSysTextArea",
                        inputId: "fsconfSysMsg",
                        promptId: "fstoconfprompt",
                        questionId: "fsconfQuestion",
                        saveBtnId: "FsConfSaveBtn",
                        infoLabelId: "idFsconfInfoLabel",
                        editBtnId: "FsToConfedit",
                        initialFlag: "funconfinitialSysMsg",
                        initialKey: "intialSysMsgfstoconf",
                        clearVBoxId: "excelContentFsToConf"
                    };
                    break;
                case "osdTSD":
                    cfg = {
                        modelName: "fstotsData",
                        responsePath: "/fsThread",
                        viewModelPath: "/FsToTs",
                        selectedMsgProp: "/selectedMsg",
                        textAreaId: "fsSysTextArea",
                        inputId: "fsSysMsg",
                        promptId: "fstotsprompt",
                        questionId: "fstotsQuestion",
                        saveBtnId: "fsSaveBtn",
                        infoLabelId: "idFsInfoLabel",
                        editBtnId: "fstotsedit",
                        initialFlag: "fstotsinitialSysMsg",
                        initialKey: "intialSysMsgfstots"
                    };
                    break;
                case "cdGen":
                    cfg = {
                        modelName: "tstocodeData",
                        responsePath: "/tsThread",
                        viewModelPath: "/TsToCode",
                        selectedMsgProp: "/selectedMsg",
                        textAreaId: "tsTextArea",
                        inputId: "tsSysMsg",
                        promptId: "tstocodeprompt",
                        questionId: "tstocodeQuestion",
                        saveBtnId: "tssavebtn",
                        infoLabelId: "idTsInfoLabel",
                        editBtnId: "tstocodeedit",
                        initialFlag: "tstocodeinitialSysMsg",
                        initialKey: "intialSysMsgtstocode"
                    };
                    break;
                case "cdRem":
                    cfg = {
                        modelName: "coderemData",
                        responsePath: "/ECCCodeThread",
                        viewModelPath: "/CodeRem",
                        selectedMsgProp: "/selectedMsg",
                        textAreaId: "coderemTextArea",
                        inputId: "coderemSysMsg",
                        promptId: "coderemprompt",
                        questionId: "eccCodeQuestion",
                        saveBtnId: "coderemSavebtn",
                        infoLabelId: "idECCCodeInfoLabel",
                        editBtnId: "coderemedit",
                        initialFlag: "codereminitialSysMsg",
                        initialKey: "intialSysMsgcoderem"
                    };
                    break;
                case "cdSum":
                    cfg = {
                        modelName: "codesumData",
                        responsePath: "/codeThread",
                        viewModelPath: "/CodeSum",
                        selectedMsgProp: "/selectedMsg",
                        textAreaId: "codesymTextArea",
                        inputId: "codesumSysMsg",
                        promptId: "codesumprompt",
                        questionId: "codeSumQuestion",
                        saveBtnId: "codesumSaveBtn",
                        infoLabelId: "idCodeInfoLabel",
                        editBtnId: "codesumedit",
                        initialFlag: "codesuminitialSysMsg",
                        initialKey: "intialSysMsgcodesum"
                    };
                    break;
                default:
                    console.error("Invalid context type:", contextType);
                    return;
            }
            //debugger
            // var oModel = oeveS.getView().getModel(cfg.modelName);
            // var sPath = oSelectedItem.getBindingContext(cfg.modelName).getPath();
            // var sSysMsg = oSelectedItem.getBindingContext(cfg.modelName).getProperty(sPath + "/PROMPT_TEMPLATE");
            // var sSysKey = oSelectedItem.getBindingContext(cfg.modelName).getProperty(sPath + "/PROMPTID");
            // oeveS.getView().getModel("viewModel").setProperty(cfg.viewModelPath + "/systemKey", sSysKey);
            // // oeveS.getView().getModel("viewModel").setProperty("/BSThread",)
            // oModel.setProperty(cfg.selectedMsgProp, sSelectedId);
            // var oTextArea = oeveS.getView().byId(cfg.textAreaId);
            // oTextArea.setValue(sSelectedText);
        },
        onPromptSelect: function (oeveP) {
            //debugger
            this.getView().byId("multiInputPrompt").setValue(oeveP.getSource().getAggregation("content")[0].getBindingContext("BSPromptData").getObject().NAME);
            this.getView().byId("descTxtAreaPrompt").setValue(oeveP.getSource().getAggregation("content")[0].getProperty("text"));
            var descToExpanded = { exTxt: oeveP.getSource().getAggregation("content")[0].getProperty("text") };
            var expModel = new sap.ui.model.json.JSONModel(descToExpanded);
            this.getView().setModel(expModel, "expModel");
            this.getView().byId("multiInputPrompt").setEnabled(false);
            var oResponseModel = this.getView().getModel("responseModel");
            oResponseModel.setProperty("/originalPrompt", oeveP.getSource().getAggregation("content")[0].getProperty("text"));
            oResponseModel.setProperty("/selectedPromptId", oeveP.getSource().getAggregation("content")[0].getBindingContext("BSPromptData").getObject().NAME);
            this.closeSysKeyFr();
        },
        getViewSettingsDialog: function (sDialogFragmentName) {
            var pDialog = this._mViewSettingsDialogs[sDialogFragmentName];

            if (!pDialog) {
                pDialog = Fragment.load({
                    id: this.getView().getId(),
                    name: sDialogFragmentName,
                    controller: this
                }).then(function (oDialog) {
                    if (Device.system.desktop) {
                        oDialog.addStyleClass("sapUiSizeCompact");
                    }
                    return oDialog;
                });
                this._mViewSettingsDialogs[sDialogFragmentName] = pDialog;
            }
            return pDialog;
        },
        handleSortButtonPressed: function () {
            this.getViewSettingsDialog("aidevcp.ns.project1.fragment.SortDialog")
                .then(function (oViewSettingsDialog) {
                    oViewSettingsDialog.open();
                });
        },
        handleSortDialogConfirm: function (oEvent) {
            // var oTable = oEvent.getSource().getParent().getParent().mAggregations,
            var mParams = oEvent.getParameters(),
                oBinding = this.getView().getModel("UserloginModel").oData,
                sPath,
                bDescending,
                aSorters = [];

            sPath = mParams.sortItem.getKey();
            bDescending = mParams.sortDescending;
            aSorters.push(new Sorter(sPath, bDescending));

            // apply the selected sort and group settings
            oBinding.sort(aSorters);
        },
        onSortChange: function (oEvent) {
            // const oTable = oEvent.getSource().getParent().getParent().mAggregations;
            const oBinding = this.getView().getModel("UserloginModel").oData;
            //const oQuickSortItem = oEvent.getParameter("item");
            //debugger
            if (oQuickSortItem.getSortOrder() === "None") {
                oBinding.sort();
            } else {
                oBinding.sort([new Sorter(oQuickSortItem.getKey(), oQuickSortItem.getSortOrder() === "Descending")]);
            }
        },
        onUploadFile: function (oEvent) {
            this.executedOnce = false;
            this.extractPDFContent(oEvent);
        },
        extractPDFContent: function (oEvent) {
            var that = this;
            var busyDialog = new sap.m.BusyDialog();
            var fileReader = new FileReader();
            var oFileUploader = this.getView().byId("fileUploader1");
            var sSelectedIconTab = this.selectedKeyFunct();
            var oResponseModel = this.getView().getModel("responseModel");
            // var aMessages = oResponseModel.getProperty("/fsThread");
            var apiModel;
            var apiSelect;
            var fileNames = [];
            var opdfpreview;
            var textArea,
                imagePreview;
            var oBundle = this.getView().getModel("i18n").getResourceBundle();
            var selectedFiles = oEvent.getParameter("files");
            // var tabToSwitchId = {
            //     "BS": "BsragSwitch",
            //     "User": "UserragSwitch",
            //     "fstoconf": "fstoconfragSwitch",
            //     "fstots": "fstotsragSwitch",
            //     "tstocode": "tstocoderagSwitch",
            //     "tstocodeGit": "tstocodeGitragSwitch",
            //     "coderem": "coderemragSwitch",
            //     "codesum": "codesumragSwitch"
            // };
            var oModel = this.getView().getModel("appmodel");
            // var contentPath="/BSContent";
            // var sContent = oModel.getProperty(contentPath); ///file path
            var finalText = "";

            var oPromptModel = this.getView().getModel("BSPromptData");
            var promptMsgData = this.getView().byId("descTxtAreaPrompt").getValue();
            var aMsgContentSystemKey = this.getView().byId("multiInputSystem").getValue();
            var aMsgContentSystemDesc = this.getView().byId("descTxtArea").getValue();


            //   const oContent = sContent + "\n" + promptMsgData;
            var aMessages = [
                {
                    "role": "system",
                    "content": aMsgContentSystemDesc
                },
                {
                    "role": "user",
                    "content": promptMsgData
                }
            ];
            var aiSelected = that.getView().byId("selModel").getSelectedKey();
            var aiModelName = that.getView().byId("selModel").getValue();
            var apiSelect = `/deployments/${aiSelected}/chat/completions?api-version=${this.sApiUrl}`;
            apiModel = aiModelName;
            // find the switchId for this tab
            // var switchId = tabToSwitchId[sSelectedIconTab];
            // var bRagaiswitchon = this.getView().byId(switchId).getState();

            // var vector = bRagaiswitchon ? 1 : 0;
            var vector = 0;
            if (selectedFiles && selectedFiles.length > 0) {
                fileNames = Array.from(selectedFiles).map(function (file) {
                    return {
                        Name: File.name
                    };

                });
            }
            ///////not using handleTabApiSetupDynamic utility function
            // var aMessages = this.getView().getModel("responseModel").getProperty(threadPath);

            var deploymentName = apiModel.split("/").pop();
            var aFiles = oFileUploader.oFileUpload.files;
            if (!aFiles || aFiles.length === 0) {
                sap.m.MessageBox.information(oBundle.getText("fileUpload"));
                return;
            }

            var oFile = aFiles[0];
            var fFormData = new FormData;
            fFormData.append("file", oFile);

            var objectStoreUrl = `/cockpit/upload/Category=` + sSelectedIconTab + `/Project=` + this._ProjectDetail + `/Vector=` + vector;
            var oHeaders = {

            };

            if (oFile.type === "application/pdf") {
                busyDialog.open();
                var that = this;
                var oSettings = {
                    "url": objectStoreUrl,
                    "method": "POST",
                    "headers": oHeaders,
                    "processData": false,
                    "contentType": false,
                    "data": fFormData,
                    success: function (result) {
                        busyDialog.close();
                        var fileModel = new sap.ui.model.json.JSONModel(result);
                        that.getView().setModel(fileModel, "fileModel");
                        var objectStorePreviewUrl = `/cockpit/getFileDetails?key=${result.objectStoreRefKey}`;
                        // opdfpreview.setVisible(true);
                        // opdfpreview.setSource(objectStorePreviewUrl);
                        // oTextArea.setVisible(false);
                        // imagePreview.setVisible(false);
                        //debugger
                        that.getView().byId("viewDocBtn").setVisible(true);
                        that.getView().getModel("fileViewModel").setProperty("/Key", result.objectStoreRefKey);
                        //debugger
                        that.getView().getModel("fileViewModel").setProperty("/Name", result.FileName);
                        that.getView().byId("docNameText").setVisible(true);
                        that.getView().byId("docNameText").setText(result.FileName);
                        sap.m.MessageBox.success(oBundle.getText("successFileUpload"));

                    }
                };
                $.ajax(oSettings);
                //oTextArea.setVisible(true)

                busyDialog.open();
                fileReader.onload = function (event) {
                    var arrayBuffer = event.target.result;
                    if (arrayBuffer) {
                        pdfjsLib.getDocument({
                            data: arrayBuffer
                        }).promise.then(function (pdf) {
                            var maxPages = pdf.numPages;
                            var countPromises = [];
                            for (var j = 1; j <= maxPages; j++) {
                                var pagePromise = pdf.getPage(j).then(function (page) {
                                    return page.getTextContent().then(function (textContent) {
                                        return textContent.items.map(function (item) {
                                            return item.str;
                                        }).join('');
                                    });
                                });
                                countPromises.push(pagePromise);
                            }
                            Promise.all(countPromises).then(function (pagesText) {
                                var pdfText = pagesText.join();
                                var oModel = this.getView().getModel("appmodel");
                                //debugger
                                switch (sSelectedIconTab) {
                                    case "BS":
                                        oModel.setProperty("/BSContent", pdfText);
                                        break;
                                    case "User":
                                        oModel.setProperty("/UserContent", pdfText);
                                        break;
                                    case "fstoconf":
                                        oModel.setProperty("/fsconfContent", pdfText);
                                        break;
                                    case "fstots":
                                        oModel.setProperty("/fsContent", pdfText);
                                        break;
                                    case "tstocode":
                                        oModel.setProperty("/tsContent", pdfText);
                                        break;
                                    // case "tstocodeGit":
                                    //     oModel.setProperty("/tsGitContent", pdfText);
                                    //     break;
                                    case "coderem":
                                        oModel.setProperty("/ECCContent", pdfText);
                                        break;
                                    case "codesum":
                                        oModel.setProperty("/CodeContent", pdfText);
                                        break;
                                    default:
                                        break;
                                }
                                //debugger
                                oModel.setProperty("/BSContent", pdfText);
                                //for existing Prompt with role user, adding file to prompt content
                                // for (var k = 0; k < aMessages.length; k++) {
                                //     if (aMessages[k].role=="user") {
                                //         aMessages[k].content = pdfText+ "\n" +aMessages[k].content;
                                //     }
                                // }

                                // aMessages.push({
                                //     "role": "user",
                                //     "content": pdfText
                                // })
                                that.getFiles();
                                busyDialog.close();
                            }.bind(this));
                        }.bind(this));
                    } else {
                        busyDialog.close();
                    }
                }.bind(this);

                fileReader.onerror = function (event) {
                    busyDialog.close();
                };

                fileReader.readAsArrayBuffer(oFile);

                //vbox code

                busyDialog.close();
            } else if (oFile.type == "image/png" || oFile.type === "image/jpeg") {

                if (deploymentName !== "gpt-4o") {
                    oFileUploader.clear();
                    sap.m.MessageBox.information(oBundle.getText("imageProcessingSupported"))
                } else {
                    //preview
                    var reader = new FileReader();

                    reader.onload = function (event) {
                        var fileDataUrl = event.target.result;
                        var imageObject = {
                            "type": "image_url",
                            "image_url": {
                                "url": fileDataUrl
                            }
                        };
                        aMessages.push({
                            "role": "user",
                            "content": [imageObject]
                        });

                        // imagePreview.setSrc(fileDataUrl);
                    };

                    reader.readAsDataURL(oFile);
                    //vbox code

                }
            }
            else if (oFile.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
                this.handleExcelUpload(oFile, sSelectedIconTab, this.getView().getModel("appmodel"), aMessages);
            }
            else {
                this.handleUploadPress(oFile);
            }
        },

        ///excel upload
        handleExcelUpload: function (oFile, sSelectedIconTab, oModel, aMessages) {
            var busyDialog = new sap.m.BusyDialog();
            busyDialog.open();

            var reader = new FileReader();
            reader.onload = function (e) {
                var data = new Uint8Array(e.target.result);
                var workbook = XLSX.read(data, { type: 'array' });
                var allText = '';
                workbook.SheetNames.forEach(function (sheetName) {
                    var sheet = workbook.Sheets[sheetName];
                    var sheetText = XLSX.utils.sheet_to_csv(sheet);
                    allText += `Sheet: ${sheetName}\n${sheetText}\n\n`;
                });

                aMessages.push({ role: "user", content: allText });

                busyDialog.close();
            }.bind(this);

            reader.readAsArrayBuffer(oFile);
        },
        //other doc upload
        handleUploadPress: function () {
            var that = this;
            var oModel = this.getView().getModel("appmodel");
            var busyDialog = new sap.m.BusyDialog();
            var sSelectedIconTab = this.getView().byId("navigationList").getSelectedKey();
            var oFileUploader = this.getView().byId("fileUploader1");
            var apiModelSelect;

            var oBundle = this.getView().getModel("i18n").getResourceBundle();


            // find the switchId for this tab
            // var switchId = tabToSwitchId[sSelectedIconTab];
            //var bRagaiswitchon = this.getView().byId(switchId).getState();

            // var vector = bRagaiswitchon ? 1 : 0;
            var vector = 0;
            //var vector =1;
            // var vector = 0;
            var aFiles = oFileUploader.oFileUpload.files;
            if (!aFiles || aFiles.length === 0) {
                sap.m.MessageBox.show(oBundle.getText("fileUpload"));
                return;
            }
            var oFile = aFiles[0];

            var allowedFileTypes = ["txt", "pdf", "docx"];
            var fileExtension = oFile.name.split('.').pop().toLowerCase();

            if (!allowedFileTypes.includes(fileExtension)) {
                sap.m.MessageBox.error(oBundle.getText("allowedFileTypes"), {
                    title: "File Type Error",
                    actions: [sap.m.MessageBox.Action.OK]
                });
                return;
            }

            if (fileExtension === "docx" || fileExtension === "txt") {
                var sFileName = oFile.name.replace(/\s+/g, '_');

                var objectStoreUrl = `/cockpit/upload/Category=` + sSelectedIconTab + `/Project=` + this._ProjectDetail + `/Vector=` + vector;

                busyDialog.open();
                var formData = new FormData();
                formData.append('file', oFile);
                var oSettings = {
                    "url": objectStoreUrl,
                    "method": "POST",
                    "processData": false,
                    "contentType": false,
                    "data": formData,
                    "success": function (data) {
                        //debugger
                        var fileModel = new sap.ui.model.json.JSONModel(data);
                        that.getView().setModel(fileModel, "fileModel");
                        // sap.m.MessageBox.show(oBundle.getText("successFileUpload"));
                        var fileReader = new FileReader();
                        var oFileUploader = "";
                        var sSelectedIconTab = this.getView().byId("iconTabBar").getSelectedKey();
                        var oResponseModel = this.getView().getModel("responseModel");
                        var aMessages;
                        var apiModel, oTextArea;
                        var oModel = this.getView().getModel("appmodel");

                        // var tabConfig = Utility.handleTabSetupDynamic({
                        //     tabKey: sSelectedIconTab,
                        //     view: this.getView(),
                        //     oResponseModel: oResponseModel,
                        //     oModel: oModel,
                        //     extractedText: data.extractedText.value
                        // });

                        const extractedContent = data.extractedText
                            ? (typeof data.extractedText === "string"
                                ? data.extractedText
                                : data.extractedText.value || JSON.stringify(data.extractedText))
                            : "";
                        //this.onExpand();
                        aMessages.push({
                            role: "user",
                            content: extractedContent
                        });
                        busyDialog.close();

                    }.bind(this),
                    "error": function (err) {
                        busyDialog.close();
                        sap.m.MessageBox.show(oBundle.getText("error"));
                    }
                };
                $.ajax(oSettings);
            }
            else {
                sap.m.MessageBox.information(oBundle.getText("error"));
            }
        },

        selectedKeyFunct: function () {
            var scenarioSel = this.getView().byId("navigationList").getSelectedKey();
            var scenario = "";
            switch (scenarioSel) {
                case "bdPMO":
                    scenario = "BS";
                    break;
                case "usrCr":
                    scenario = "User";
                    break;
                case "fcFSD":
                    scenario = "fstoconf";
                    break;
                case "osdTSD":
                    scenario = "fstots";
                    break;
                case "cdGen":
                    scenario = "tstocode";
                    break;
                // case "tstocodeGit":
                //      keyConst = "TsCodGit_CG-DevCockpit_";
                //     break;
                case "cdRem":
                    scenario = "coderem";
                    break;
                case "cdSum":
                    scenario = "codesum";
                    break;
            }
            return scenario;
        },
        MergeButtonTest: function () {
            var that = this;
            var sSelectedIconTab = this.selectedKeyFunct();
            var oModel = this.getView().getModel("appmodel");
            // var Ragaiswitchon = ""
            // switch (sSelectedIconTab) {
            //     case "BS":
            //         Ragaiswitchon = that.getView().byId("BsragSwitch").getState();
            //         break;
            //     case "User":
            //         Ragaiswitchon = that.getView().byId("UserragSwitch").getState();
            //         break;
            //     case "fstoconf":
            //         Ragaiswitchon = that.getView().byId("fstoconfragSwitch").getState();
            //         break;
            //     case "fstots":
            //         Ragaiswitchon = that.getView().byId("fstotsragSwitch").getState();
            //         break;
            //     case "tstocode":
            //         Ragaiswitchon = that.getView().byId("tstocoderagSwitch").getState();
            //         break;
            //     case "tstocodeGit":
            //         Ragaiswitchon = that.getView().byId("tstocodeGitragSwitch").getState();
            //         break;
            //     case "coderem":
            //         Ragaiswitchon = that.getView().byId("coderemragSwitch").getState();
            //         break;
            //     case "codesum":
            //         Ragaiswitchon = that.getView().byId("codesumragSwitch").getState();
            //         break;
            //     default:
            //         break;
            // }

            // if (Ragaiswitchon) {
            //     that.RagImpliment();
            // } else {

            var oQuestionAI;
            var oFileUploader;
            // var sInputFieldId = "";
            var aMessages;
            var oResponseModel = this.getView().getModel("responseModel");
            var oBundle = this.getView().getModel("i18n").getResourceBundle();


            if (!this.isSystemSaved) {
                MessageBox.warning(oBundle.getText("mandatorySysMsg"));
                return;
            }
            var oPromptModel = this.getView().getModel("BSPromptData");
            var promptMsgData = this.getView().byId("descTxtAreaPrompt").getValue();

            oQuestionAI = promptMsgData;

            var contentPath = "/BSContent";
            var sContent = oModel.getProperty(contentPath); ///file path



            var aiSelected = that.getView().byId("selModel").getSelectedKey();//
            var aiModelName = that.getView().byId("selModel").getValue(); //
            var apiUrl4 = Utility.getApiUrl(aiModelName, aiSelected, this.sApiUrl);//
            var aMsgContentSystemDesc = this.getView().byId("descTxtArea").getValue();
            const oContent = sContent + "\n" + promptMsgData;
            var aMessages = [
                {
                    "role": "system",
                    "content": aMsgContentSystemDesc
                },
                {
                    "role": "user",
                    "content": oContent
                }
            ];
            oFileUploader = this.byId("fileUploader1");

            var oModel = this.getView().getModel("appmodel");

            var aFiles = oFileUploader.oFileUpload.files;
            var _this = this;

            if (_this.executedOnce) {
                this.reUploadContentResponse();
            } else if (!_this.executedOnce && (!aFiles || aFiles.length !== 0)) {
                if (aFiles[0].type === "image/png" || aFiles[0].type === "image/jpeg") {
                    this.onImageUpload();
                    _this.executedOnce = true;
                } else {
                    this.uploadContentResponse();
                    _this.executedOnce = true;
                }
            } else if (_this.executedOnce === false) {
                this.handleUploadContentPress();
                _this.executedOnce = true;
            }
            this.getFiles();
            // }
            var oResponseModel = this.getView().getModel("responseModel");
            oResponseModel.setProperty("/selectedPromptId", "");
            oResponseModel.setProperty("/originalPrompt", "");
        },

        handleUploadContentPress: async function () {
            var _this = this;
            var oBundle = this.getView().getModel("i18n").getResourceBundle();
            var oModel = this.getView().getModel("appmodel");
            var busyDialog = new sap.m.BusyDialog();
            var sSelectedIconTab = this.selectedKeyFunct();
            var oQuestionAI
            var apiModel, apiModelName;
            var apiUrl,
                oPromptModel,
                oComboBox,
                sPath;
            var oToken;
            var usedToken;
            var sSysMsg;
            var oViewModel = this.getView().getModel("viewModel");
            var aMsgContentSystemKey = this.getView().byId("multiInputSystem").getValue();
            var aMsgContentSystemDesc = this.getView().byId("descTxtArea").getValue();

            var promptMsgData = this.getView().byId("descTxtAreaPrompt").getValue();
            //debugger
            var contentPath = "/BSContent";
            var sContent = oModel.getProperty(contentPath); ///file path


            var finalText = "";
            var aiSelected = that.getView().byId("selModel").getSelectedKey();//
            var aiModelName = that.getView().byId("selModel").getValue(); //
            var apiUrl4 = Utility.getApiUrl(aiModelName, aiSelected, this.sApiUrl);//
            var oPromptModel = this.getView().getModel("BSPromptData");
            const oContent = sContent + "\n" + promptMsgData;
            var aMessages = [
                {
                    "role": "system",
                    "content": aMsgContentSystemDesc
                },
                {
                    "role": "user",
                    "content": oContent
                }
            ];
            this.getView().getModel("appmodel").setProperty(userInputPath, "");

            var oPromptModel = this.getView().getModel("BSPromptData");
            var localData = oPromptModel.getData();
            var existsInLocalData = localData.some(item => item.PROMPT_TEMPLATE === promptMsgData);
            var isFirstResponse = true;

            Utility.createAndFetchPromptDetails(
                promptMsgData,
                sSelectedIconTab,
                existsInLocalData,
                this,
                oPromptModel,
                oBundle,
                isFirstResponse
            );
            var payload1 = Utility.createPayloadBasedOnModel(aiModelName, aMessages, oViewModel, this);

            var histPayload = Utility.createPayloadBasedOnModelNonStream(aiModelName, aMessages, oViewModel, this);
            var payloadNonStream = histPayload;

            this.apiCall(apiUrl4, payload1, payloadNonStream, busyDialog, aiModelName, oModel, promptMsgData);
        },
        apiCall: async function (apiUrl4, payload1, payloadNonStream, busyDialog, aiModelName, oModel, promptMsgData) {
            let oToken, usedToken;
            const oBundle = this.getView().getModel("i18n").getResourceBundle();
            const oViewModel = this.getView().getModel("viewModel");
            busyDialog.open()
            try {

                const response = await fetch(apiUrl4, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...this.defaultHeaders
                    },
                    body: JSON.stringify(payload1)
                });
                //debugger
                const reader = response.body.getReader();
                const decoder = new TextDecoder("utf-8");
                const sResponseChunks = [];
                let buffer = "";
                let result = '';
                while (true) {

                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });

                    const parts = buffer.split("\n\n");
                    buffer = parts.pop(); // keep last incomplete part

                    for (const part of parts) {
                        if (part.trim().startsWith('data: ')) {
                            const data = part.replace('data: ', '').trim();
                            if (data === '[DONE]') {
                                break;
                            }
                            try {

                                const json = JSON.parse(data);
                                const deltaText = json.choices?.[0]?.delta?.content;


                                if (deltaText) {
                                    result += deltaText;

                                    that.getOwnerComponent().getModel("airesponseDetailModel").setProperty("/resp", result);

                                    finalText = finalText.concat(result, "");
                                    sResponseChunks.push({
                                        role: 'assistant',
                                        content: deltaText
                                    });
                                    BusyIndicator.hide();
                                }
                            } catch (err) {
                                console.error('Stream parse error:', err);
                                BusyIndicator.hide();
                            }
                        }
                        else if (part.trim().startsWith('{')) {
                            var json = JSON.parse(part.slice(0, part.indexOf('}') + 1));

                            var token = json.token;
                            var citationsData = json.citations;
                        }

                    }
                }

                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                var keytoSend = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                that.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: aiModelName, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });
                // reader.releaseLock();
                 ///commenting history for testing
                // //debugger
                // const { message: oResMsg, usedTokens: oUsedToken, rawText: sResponse } =
                //     await Utility.processAPIResponse(this, payloadNonStream, response, aiModelName, busyDialog, apiUrl4);
                // //debugger
                // var histData = {
                //     promptHistory: promptMsgData,
                //     aiResponseHistory: sResponse
                // };
                // that.getOwnerComponent().getModel("historyModel").oData.push(histData);
                // that.getOwnerComponent().getModel("historyModel").refresh();
                const sSelectedIconTab = this.selectedKeyFunct();
                const oResponseModel = this.getView().getModel("responseModel");
                //debugger
                const tokenData = oModel.getProperty(`/${sSelectedIconTab}/${aiModelName}`);
                if (tokenData) {
                    oToken = tokenData.TotalToken || 0;
                    usedToken = tokenData.UsageToken || 0;
                }
                //debugger
                //uncomment usage token call
            //     Utility.handleTabResponseDynamic({
            //         tabKey: sSelectedIconTab,
            //         getView: this.getView.bind(this),
            //         context: this,
            //         sResponse: sResponse,
            //         oResMsg: oResMsg,
            //         oQuestionAI: promptMsgData,
            //         oUsedToken: oUsedToken,
            //         oToken: oToken,
            //         oViewModel: oViewModel
            //     });
            //     //debugger///check siddhi
            //  this.sendTokenUsageLog(oUsedToken);
             //debugger
                var keytoSend = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                that.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: aiModelName, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });
                
            } catch (error) {
                busyDialog.close();
                try {
                    const responseMsg = await error.response?.json();
                    if (responseMsg?.error?.code === "429") {
                        sap.m.MessageBox.information(oBundle.getText("errorMsgManyRequest"));
                    } else {
                        sap.m.MessageBox.information(oBundle.getText("openAIErrorMsg"));
                    }
                } catch (parseError) {
                    sap.m.MessageBox.information(oBundle.getText("openAIErrorMsg"));
                }

                console.error("API call failed:", error);
            } finally {
                busyDialog.close();
            }

        },
        reUploadContentResponse: async function () {
            //debugger
            var that = this;
            const view = this.getView();
            let sSelectedIconTab = this.selectedKeyFunct();
            const oBundle = view.getModel("i18n").getResourceBundle();
            const oViewModel = view.getModel("viewModel");
            const oResponseModel = view.getModel("responseModel");
            const appModel = view.getModel("appmodel");
            //debugger
            const oTokenModel = view.getModel("TokenLimit");
            const busyDialog = new sap.m.BusyDialog();
            //debugger


            var aMsgContentSystemKey = this.getView().byId("multiInputSystem").getValue();
            var aMsgContentSystemDesc = this.getView().byId("descTxtArea").getValue();


            var finalText = "";
            var aiSelected = that.getView().byId("selModel").getSelectedKey();//
            var aiModelName = that.getView().byId("selModel").getValue(); //
            var apiUrl4 = Utility.getApiUrl(aiModelName, aiSelected, this.sApiUrl);//
            var oPromptModel = this.getView().getModel("BSPromptData");
            var promptMsgData = this.getView().byId("descTxtAreaPrompt").getValue();


            //here check handleUserMessageDynamic
            const {
                oMsg,
                userInput,
                isUserContent,
                updatedThread
            } = Utility.handleUserMessageDynamic({
                tabKey: sSelectedIconTab,
                view,
                oViewModel,
                oResponseModel
            });
            //debugger
            // const userInput = oMsg?.content;

            if (!isUserContent && (!promptMsgData || promptMsgData === "")) {
                MessageBox.information(oBundle.getText("userInputMsg"));
                return;
            }
            var localData = [];
            var existsInLocalData = true;
            if (oPromptModel.getData().length == 0) {
                localData = [];
            } else {
                localData = oPromptModel.getData();
                existsInLocalData = isUserContent ? true : localData.some(item => {
                    return item.PROMPT_TEMPLATE?.toLowerCase() === promptMsgData.toLowerCase();
                });
            }


            Utility.createAndFetchPromptDetails(
                userInput,
                sSelectedIconTab,
                existsInLocalData,
                this,
                oPromptModel,
                oBundle
            );

            busyDialog.open();
            var payloadNonStream = Utility.createPayloadBasedOnModelNonStream(aiModelName, updatedThread, oViewModel, this);

            const payload = Utility.createPayloadBasedOnModel(aiModelName, updatedThread, oViewModel, this);

            try {
                const response = await fetch(apiUrl4, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...this.defaultHeaders
                    },
                    body: JSON.stringify(payload)
                });
                //debugger
                const reader = response.body.getReader();
                const decoder = new TextDecoder("utf-8");
                const sResponseChunks = [];
                let buffer = "";
                let result = '';
                while (true) {

                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });

                    const parts = buffer.split("\n\n");
                    buffer = parts.pop(); // keep last incomplete part

                    for (const part of parts) {
                        if (part.trim().startsWith('data: ')) {
                            const data = part.replace('data: ', '').trim();
                            if (data === '[DONE]') {
                                break;
                            }
                            try {

                                const json = JSON.parse(data);
                                const deltaText = json.choices?.[0]?.delta?.content;


                                if (deltaText) {
                                    result += deltaText;

                                    that.getOwnerComponent().getModel("airesponseDetailModel").setProperty("/resp", result);

                                    finalText = finalText.concat(result, "");
                                    sResponseChunks.push({
                                        role: 'assistant',
                                        content: deltaText
                                    });
                                    BusyIndicator.hide();
                                }
                            } catch (err) {
                                console.error('Stream parse error:', err);
                                BusyIndicator.hide();
                            }
                        }
                        else if (part.trim().startsWith('{')) {
                            var json = JSON.parse(part.slice(0, part.indexOf('}') + 1));

                            var token = json.token;
                            var citationsData = json.citations;
                        }

                    }
                }
                var keytoSend = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                that.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: aiModelName, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });
                // //debugger
                // const { message: oResMsg, usedTokens: oUsedToken, rawText: sResponse } = await Utility.processAPIResponse(this, payloadNonStream, response, aiModelName, busyDialog, apiUrl4, reader);
                // var histData = {
                //     promptHistory: promptMsgData,
                //     aiResponseHistory: sResponse
                // };
                // that.getOwnerComponent().getModel("historyModel").oData.push(histData);
                // that.getOwnerComponent().getModel("historyModel").refresh();
                //debugger
                const tokenData = oTokenModel.getProperty(`/${sSelectedIconTab}/${aiModelName}`);
                let oToken = tokenData?.TotalToken ?? 0;
                let usedToken = tokenData?.UsageToken ?? 0;
                const priceText = "Token Limit : " + oUsedToken + " / " + oToken;
                //////that.getOwnerComponent().getModel("airesponseDetailModel").setProperty("/resp", sResponse);

                // Utility.handleResponseProcessingDynamic({
                //     tabKey: sSelectedIconTab,
                //     view,
                //     oResponseModel,
                //     oViewModel,
                //     sResponse,
                //     oResMsg,
                //     userInput,
                //     priceText,
                //     context: this
                // });
               // this.sendTokenUsageLog(oUsedToken);
 var keytoSend = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                that.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: aiModelName, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });
               
            } catch (error) {
                // busyDialog.close();
                try {
                    const responseMsg = await error.response?.json();
                    if (responseMsg?.error?.code === "429") {
                        sap.m.MessageBox.error(oBundle.getText("errorMsgManyRequest"));
                    } else {
                        sap.m.MessageBox.error(oBundle.getText("openAIErrorMsg"));
                    }
                } catch (parseError) {
                    sap.m.MessageBox.error(oBundle.getText("openAIErrorMsg"));
                }
                console.error("API call failed:", error);
            } finally {
                busyDialog.close();
            }
        },

        onAIselect: function (eve) {
            var keytoSend = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
            var selectedAI = eve.getSource().getSelectedItem().mProperties.text;
            this.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: selectedAI, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });

        },
        onSearch: function (url) {
            //debugger
            var that = this;
            //sys call
            //var selectedcat = eveFilterbar.getSource().getProperty().getKey();
            var sUrl = "/lm/promptTemplates?scenario=BS&version=0.0.1";
            sUrl = url;
            //debugger
            var allPrompts = [];
            var allPromptsModel = new sap.ui.model.json.JSONModel(allPrompts);
            that.getView().setModel(allPromptsModel, "allPromptsModel");
            that.getView().getModel("allPromptsModel").refresh();
            return new Promise(function (resolve, reject) {
                $.ajax({
                    url: sUrl,
                    method: "GET",
                    success: function (data) {
                        //debugger
                        if (data && data.resources && data.resources.length > 0) {

                            var fetchDetails = data.resources.map(function (resource) {
                                return $.ajax({
                                    url: `/lm/promptTemplates/${resource.id}`,
                                    method: "GET",
                                    headers: that.defaultHeaders
                                }).then(async function (response) {
                                    if (response && response.spec && response.spec.defaults) {
                                        allPrompts.push({ ID: response.id, Prompt_Template: response.spec.template[0].content, UpdatedAt: "", ProjectId: response.spec.defaults.ProjectId, Date_Added: response.creationTimestamp, Category: response.scenario, MsgType: "", UserId: response.spec.defaults.UserId, UpdatedBy: "", promptId: response.name });

                                        allPrompts.map((unit) => {
                                            // if (response.spec.template[0].role == "system") {
                                            //     unit.MsgType = "System Message";
                                            // } else 
                                            if (response.spec.template[0].role == "user") {
                                                unit.MsgType = "Prompt";
                                            } else if (response.spec.template[0].role == "system") {
                                                unit.MsgType = "System Message";
                                            }
                                            switch (unit.Category) {
                                                case "BS":
                                                    return unit.Category = "Business Discussion/PMO";
                                                    break;
                                                case "User":
                                                    return unit.Category = "User Story Creation";
                                                    break;
                                                case "fstoconf":
                                                    return unit.Category = "Functional Configuration/FSD";
                                                    break;
                                                case "fstots":
                                                    return unit.Category = "OSD/TSD";
                                                    break;
                                                case "tstocode":
                                                    return unit.Category = "Code Generation";
                                                    break;
                                                case "coderem":
                                                    return unit.Category = "Code Remediation";
                                                    break;
                                                case "codesum":
                                                    return unit.Category = "Code Summary";
                                                    break;
                                                case "tut":
                                                    return unit.Category = "Technical User Testing";
                                                    break;
                                            }
                                            return unit;
                                        });

                                    } that.getView().getModel("allPromptsModel").refresh();
                                });
                            });
                        }
                    }
                });
            });

        },
        catSelChange: function (eveSelCh) {
            //debugger
            var selPar = eveSelCh.getSource().getSelectedKey();
            var url = "/lm/promptTemplates?scenario=" + selPar + "&version=0.0.1";
            this.onSearch(url);
        },
        ////begin app functions
        getLogoutTime: function () {

            var that = this;
            var mailId = that.getOwnerComponent().getModel("NetworkGraphModel").getProperty("/loggedInUserEmailId");
            var date = new Date().toISOString();
            var logout_time = date.slice(0, date.indexOf("."));
            logout_time = logout_time + "Z";
            var sessionId = that.getOwnerComponent().getModel("NetworkGraphModel").getProperty("/sessionId");
            var oPayload = {
                Email_Id: mailId,
                logout_time: logout_time,
                session_id: sessionId
            };
            var payload = {};

            payload["payload"] = oPayload;
            $.ajax({
                url: '/cockpit/saveLogout',
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify(payload),
                success: function (data, status, xhr) {
                    console.log("logout time recorded");
                    console.log(data.value.message);
                },
                error: function (jqXhr, textStatus, errorMessage) {
                    console.log("Error");
                    console.log(JSON.parse(jqXhr.responseText).error.message);
                }
            });
        },
        updateProjectDetails: function (oEvent) {
            var sessionId = this.getView().getModel("prjModel").getProperty("/sessionId");
            var sessionId = this.getOwnerComponent().getModel("NetworkGraphModel").getProperty("/sessionId");


            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext("prjModel");
            var oContext = oItem.getBindingContext("NetworkGraphModel");
            var projectId = oContext.getProperty("project");
            var oPayload = {
                session_id: sessionId,
                project: projectId
            };

            $.ajax({
                url: "/cockpit/updateProject",
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify(oPayload),
                success: function (data) {
                    console.log("Project updated successfully:", data);
                },
                error: function (xhr, status, error) {
                    console.error("Error updating project:", error);
                }
            });
        },
        getTime: function () {
            var userName = this.getOwnerComponent().getModel("NetworkGraphModel").getProperty("/loggedInUserName");
            var mailId = this.getOwnerComponent().getModel("NetworkGraphModel").getProperty("/loggedInUserEmailId");
            var date = new Date().toISOString();
            var loginTime = date.slice(0, date.indexOf("."));
            loginTime = loginTime + "Z";
            var nwModel = this.getOwnerComponent().getModel("NetworkGraphModel");

            var oPayload = {
                Email_Id: mailId,
                UserName: userName,
                login_time: loginTime

            };
            var payload = {};
            payload["payload"] = oPayload;
            $.ajax({
                url: '/cockpit/saveLogin',
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify(payload),
                success: function (data, status, xhr) {
                    var sessionId = data.value.result.session_id;
                    nwModel.setProperty("/sessionId", sessionId);

                    console.log("Success");
                    console.log(data.value.message);
                },
                error: function (jqXhr, textStatus, errorMessage) {
                    console.log("Error");
                    console.log(JSON.parse(jqXhr.responseText).error.message);

                }
            });

        },

        uploadContentResponse: async function () {
            var that = this;
            var sSelectedIconTab = this.selectedKeyFunct();
            var apiModel, apiModelName;
            var apiUrl;
            var oQuestionAI;
            var messages,
                oPromptModel,
                oComboBox,
                sPath;
            var oToken;
            var usedToken;
            var oModel = this.getView().getModel("appmodel");
            var oResponseModel = this.getView().getModel("responseModel");
            var oBundle = this.getView().getModel("i18n").getResourceBundle();
            var oViewModel = this.getView().getModel("viewModel");
            var oViewModel = this.getView().getModel("viewModel");
            var aMsgContentSystemKey = this.getView().byId("multiInputSystem").getValue();
            var aMsgContentSystemDesc = this.getView().byId("descTxtArea").getValue();

            var promptMsgData = this.getView().byId("descTxtAreaPrompt").getValue();
            var oQuestionAI = promptMsgData;
            var contentPath = "/BSContent";
            var sContent = oModel.getProperty(contentPath); ///file path


            var finalText = "";
            var aiSelected = that.getView().byId("selModel").getSelectedKey();//
            var aiModelName = that.getView().byId("selModel").getValue(); //
            var apiUrl4 = Utility.getApiUrl(aiModelName, aiSelected, this.sApiUrl);//
            var oPromptModel = this.getView().getModel("BSPromptData");
            var oContent = sContent + "\n" + promptMsgData;
            var aMessages = [
                {
                    "role": "system",
                    "content": aMsgContentSystemDesc
                },
                {
                    "role": "user",
                    "content": oContent
                }
            ];
            var tabConfig = Utility.handleTabPromptSetupDynamic({
                tabKey: sSelectedIconTab,
                view: this.getView(),
                sUrl: this.sUrl,
                sApiUrl: this.sApiUrl,
                oResponseModel: this.getView().getModel("responseModel")
            });
            var oPromptModel = this.getView().getModel("BSPromptData");
            var {
                apiModel,
                apiModelName,
                apiUrl,
                oQuestionAI,
                oContent,
                aMessages,
                oPromptModel,
                oComboBox,
                sPath
            } = tabConfig;
            //  var apiModel = that.getView().byId("selModel").getSelectedKey();
            // var apiModelName = that.getView().byId("selModel").getValue();
            //here
            var oPromptModel = this.getView().getModel("BSPromptData");
            var oModel = this.getView().getModel("TokenLimit");
            //debugger
            var isUserContent = true;
            if (!isUserContent && (!promptMsgData || promptMsgData === "")) {
                MessageBox.information(oBundle.getText("userInputMsg"));
                return;
            }
            var localData = oPromptModel.getData();
            var existsInLocalData = localData.some(item => item.PROMPT_TEMPLATE === promptMsgData);


            var isFirstResponse = true;
            Utility.createAndFetchPromptDetails(
                oQuestionAI,
                sSelectedIconTab,
                existsInLocalData,
                this,
                oPromptModel,
                oBundle,
                isFirstResponse
            );

            switch (sSelectedIconTab) {
                case "BS":
                    this.getView().getModel("appmodel").setProperty("/BSuserInput", "");
                    break;
                case "User":
                    this.getView().getModel("appmodel").setProperty("/UserInput", "");
                    break;
                case "fstoconf":
                    this.getView().getModel("appmodel").setProperty("/fsconfuserInput", "");
                    break;
                case "fstots":
                    this.getView().getModel("appmodel").setProperty("/fsuserInput", "");
                    break;
                case "tstocode":
                    this.getView().getModel("appmodel").setProperty("/tsuserInput", "");
                    break;
                case "tstocodeGit":
                    this.getView().getModel("appmodel").setProperty("/tsGituserInput", "");
                    break;
                case "coderem":
                    this.getView().getModel("appmodel").setProperty("/ECCCodeuserInput", "");
                    break;
                case "codesum":
                    this.getView().getModel("appmodel").setProperty("/codesummaryuserInput", "");
                    break;
                default:
                    break;
            }
            var oViewModel = this.getView().getModel("viewModel");
            var payloadNonStream = Utility.createPayloadBasedOnModelNonStream(apiModelName, aMessages, oViewModel, this);
            var payload = Utility.createPayloadBasedOnModel(apiModelName, aMessages, oViewModel, this);

            var busyDialog = new sap.m.BusyDialog();
            busyDialog.open();
            try {

                const response = await fetch(apiUrl4, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...this.defaultHeaders
                    },
                    body: JSON.stringify(payload)
                });



                const oResponseModel = this.getView().getModel("responseModel");
                const reader = response.body.getReader();
                const decoder = new TextDecoder("utf-8");
                const sResponseChunks = [];
                let buffer = "";
                let result = '';
                while (true) {

                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });

                    const parts = buffer.split("\n\n");
                    buffer = parts.pop(); // keep last incomplete part

                    for (const part of parts) {
                        if (part.trim().startsWith('data: ')) {
                            const data = part.replace('data: ', '').trim();
                            if (data === '[DONE]') {
                                break;
                            }
                            try {

                                const json = JSON.parse(data);
                                const deltaText = json.choices?.[0]?.delta?.content;


                                if (deltaText) {
                                    result += deltaText;

                                    that.getOwnerComponent().getModel("airesponseDetailModel").setProperty("/resp", result);

                                    finalText = finalText.concat(result, "");
                                    sResponseChunks.push({
                                        role: 'assistant',
                                        content: deltaText
                                    });
                                    BusyIndicator.hide();
                                }
                            } catch (err) {
                                console.error('Stream parse error:', err);
                                BusyIndicator.hide();
                            }
                        }
                        else if (part.trim().startsWith('{')) {
                            var json = JSON.parse(part.slice(0, part.indexOf('}') + 1));

                            var token = json.token;
                            var citationsData = json.citations;
                        }

                    }
                }

                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                var keytoSend = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                that.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: aiModelName, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });

                // const { message: oResMsg, usedTokens: oUsedToken, rawText: sResponse } =
                //     //    await Utility.processAPIResponse(this, response, apiModelName, busyDialog);
                //     await Utility.processAPIResponse(this, payloadNonStream, response, apiModelName, busyDialog, apiUrl4, reader);

                // var histData = {
                //     promptHistory: promptMsgData,
                //     aiResponseHistory: sResponse
                // };
                // that.getOwnerComponent().getModel("historyModel").oData.push(histData);
                // that.getOwnerComponent().getModel("historyModel").refresh();
                const tokenData = oModel.getProperty(`/${sSelectedIconTab}/${apiModelName}`);

                if (tokenData) {
                    oToken = tokenData.TotalToken || 0;
                    usedToken = tokenData.UsageToken || 0;
                }

                var priceText = "Token Limit : " + oUsedToken + " / " + oToken;
                var oUsage;

                // Utility.handleApiResponseDynamic({
                //     tabKey: sSelectedIconTab,
                //     oResponseModel: this.getView().getModel("responseModel"),
                //     oViewModel: this.getView().getModel("viewModel"),
                //     sResponse: sResponse,
                //     oResMsg: oResMsg,
                //     oQuestionAI: oQuestionAI,
                //     priceText: priceText,
                //     view: this.getView(),
                //     busyDialog: busyDialog,
                //     context: this
                // });
                // this.sendTokenUsageLog(oUsedToken);
var keytoSend = this.getView().getModel("selKeyForDetailDetail").getProperty("/keyD");
                that.getOwnerComponent().getModel("airesponseDetailModel").refresh();
                that.oRouter.navTo("DetailDetail", { dispKey: keytoSend, aimodel: aiModelName, layout: fioriLibrary.LayoutType.TwoColumnsBeginExpanded });

            } catch (error) {

                sap.m.MessageBox.error(oBundle.getText("errorAzureAPI"));
            } finally {
                busyDialog.close();
            }
        },

    });
});