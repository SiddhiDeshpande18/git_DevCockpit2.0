sap.ui.define([
    "sap/ui/core/UIComponent",
    "aidevcp/ns/project1/model/models",
    "sap/f/library",
    'sap/ui/model/json/JSONModel',
    "sap/f/FlexibleColumnLayoutSemanticHelper",
    "sap/ui/core/BusyIndicator",
    "sap/ushell/Container"
], (UIComponent, models, fioriLibrary, JSONModel, FlexibleColumnLayoutSemanticHelper, BusyIndicator,Container) => {
    "use strict";
    return UIComponent.extend("aidevcp.ns.project1.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },
        defaultHeaders: {
            "AI-Resource-Group": "default",
            "Content-Security-Policy": "default-src'none'"
        },
        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);
            // set the device model
            this.setModel(models.createDeviceModel(), "device");
            //for flexiblecol
            var oModel = new JSONModel();
            this.setModel(oModel);
            var oRouter = this.getRouter();
            oRouter.attachBeforeRouteMatched(this._onBeforeRouteMatched, this);
            // enable routing
            this.getRouter().initialize();
            var oModel = new JSONModel({
                "selectedProject": "CG-DevCockpit",
                "loggedInUserEmailId": "",
                "UseCaseKey": ""
            });

            this.setModel(oModel, "NetworkGraphModel");
            var respData={resp:""};
            var airesponseDetailModel=new JSONModel(respData);
            this.setModel(airesponseDetailModel, "airesponseDetailModel");
            var historyData = [];
            var oHistoryModel = new sap.ui.model.json.JSONModel(historyData);
            this.setModel(oHistoryModel, "historyModel");
            this.promptReg();
            this.getFoundationModels();
            this.checkRoles();

        },
        _onBeforeRouteMatched: function (oEvent) {
            var oModel = this.getModel();
            var sLayout = oEvent.getParameters().arguments.layout;

            // If there is no layout parameter, set a default layout (normally OneColumn)
            if (!sLayout) {
                //  sLayout = fioriLibrary.LayoutType.TwoColumnsMidExpanded;
                sLayout = fioriLibrary.LayoutType.OneColumn;
            }
            oModel.setProperty("/layout", sLayout);
        },
        checkRoles: function () {
            var that = this;
            return new Promise(function (resolve, reject) {
                $.ajax({
                    url: "/user-api/currentUser",
                    method: "GET",
                    success: function (data) {
                        debugger
                        var isAdmin = "";
                        console.log("User Info:", data);
                        var flagModel = that.getModel('flagModel');
                        if (!flagModel) {
                            flagModel = new sap.ui.model.json.JSONModel();
                            that.setModel(flagModel, "flagModel");
                        }
                        if (data && data.scopes) {
                            var xsAppName = data.scopes.find(scopes => scopes.includes("!") && scopes.includes("."))?.split(".")[0];

                            if (xsAppName) {
                                var adminRole = xsAppName + ".Admin";
                                var isAdmin = data.scopes.includes(adminRole);
                                flagModel.setProperty("/isAdmin", isAdmin);

                                var clientRole = xsAppName + ".Client";
                                var isClient = data.scopes.includes(clientRole);
                                flagModel.setProperty("/isClient", isClient);
                                var devRole = xsAppName + ".Developer";
                                var isDev = data.scopes.includes(devRole);
                                flagModel.setProperty("/isDev", isDev);
                            }
                            that.getUserinfo(data);
                        }
                        resolve({ isAdmin, isClient, isDev });
                    },
                    error: function (err) {
                        console.error("Failed to fetch user roles:", err);
                    }
                });
            });

        },
        getUserinfo: function (loginData) {
            debugger
            // if (sap.ushell && sap.ushell.Container && sap.ushell.Container.getService("UserInfo")) {
            //     var oUserInfoService = sap.ushell.Container.getService("UserInfo");
              
                if (loginData.email) {
                    this._loggedInUser = loginData.email;
                } 
                //  if (sEmailId) {
                //     this._loggedInUser = sEmailId;
                // } 
            //     else if (sUserId && sUserId !== 'DEFAULT_USER'){
            //         this._loggedInUser = sUserId;
            //  }

            loginData.fullName=loginData.firstName+loginData.lastname;
            var userInforModel= new sap.ui.model.json.JSONModel();
            userInforModel.setData(loginData);
            this.setModel(userInforModel,"userInforModel");
            this.getModel("NetworkGraphModel").setProperty("/loggedInUserEmailId", loginData.email);

           this.getModel("NetworkGraphModel").setProperty("/loggedInUserName",loginData.fullName);

        },
        getFoundationModels: function () {
            var sUrl = "/lm/scenarios/foundation-models/models";
            debugger
            return new Promise(function (resolve, reject) {
                jQuery.ajax({
                    url: sUrl,
                    method: "GET",
                    headers: this.defaultHeaders,
                    success: function (data) {
                        debugger
                        var tokenData = {};

                        if (Array.isArray(data.resources)) {
                            data.resources.forEach(function (modelInfo) {
                                if (modelInfo.model && modelInfo.versions[0].contextLength) {
                                    tokenData[modelInfo.model] = {
                                        UsageToken: 0,
                                        TotalToken: modelInfo.versions[0].contextLength
                                    };
                                }
                            });
                        }

                        const tabs = [
                            "BS", "User", "fstoconf", "fstots", "tstocode", "tstocodeGit",
                            "coderem", "codesum","tut"
                        ];
                        const tokenConfigByTab = {};

                        tabs.forEach(tab => {
                            tokenConfigByTab[tab] = { ...tokenData };
                        });

                        var oModel = new sap.ui.model.json.JSONModel();
                        oModel.setData(tokenConfigByTab);
                        this.setModel(oModel, "TokenLimit");
                        console.log("Token Data:", tokenConfigByTab);
                        resolve();
                    }.bind(this),
                    error: function (xhr, status, error) {
                        console.error("API Error:", status, error);
                        reject(error);
                    }
                });
            }.bind(this));
        },
        
        promptReg: function () {
            debugger
            var that = this;
            var urltoCall = "/lm/promptTemplates?scenario=BS&version=0.0.1"
            debugger
            var isAdmin = "";
            return new Promise(function (resolve, reject) {
                $.ajax({
                    url: urltoCall,
                    method: "GET",
                    success: function (data) {
                        debugger
                        console.log("prompt registry Info:", data);


                        resolve({ isAdmin, isClient, isDev });
                    },
                    error: function (err) {
                        console.error("Failed to fetch user roles:", err);
                    }
                });
            });

        },
    });
});