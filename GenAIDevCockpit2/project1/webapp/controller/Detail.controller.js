sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/f/library"
], (Controller, library) => {
    "use strict";

    return Controller.extend("aidevcp.ns.project1.controller.Detail", {
        onInit() {
            	///////////////NOT USING THIS PAGE AND CONTROLLER ///////////////////////////
            var oOwnerComponent = this.getOwnerComponent();

            this.oRouter = oOwnerComponent.getRouter();
            this.oModel = oOwnerComponent.getModel();
         //  this.oRouter.getRoute("Detail").attachPatternMatched(this.onRouteMatched, this);
            var ai = [{
                modelName: "ChatGPT",
                key: "M1"
            },
            {
                modelName: "Mistral",
                key: "M2"
            },
            {
                modelName: "Perplexity",
                key: "M3"
            },
            {
                modelName: "Gemini",
                key: "M4"
            }];
            var aiModels = new sap.ui.model.json.JSONModel(ai);
            this.getView().setModel(aiModels, "aiModels");

            ///for select list
            var docData=[
                {
                    docID:"d1",
                    docName:"Document 1.txt",
                    doc:""
                },
                {
                    docID:"d2",
                    docName:"Document 2.pdf",
                    doc:""
                },
                {
                    docID:"d3",
                    docName:"Document 3.txt",
                    doc:""
                },
                {
                    docID:"d4",
                    docName:"Document 4.pdf",
                    doc:""
                },
                {
                    docID:"d5",
                    docName:"Document 5.txt",
                    doc:""
                }
            ];
            var docModels = new sap.ui.model.json.JSONModel(docData);
            this.getView().setModel(docModels, "docModels");
            // this.oRouter.getRoute("View1").attachPatternMatched(this._onProductMatched, this);
            // this.oRouter.getRoute("Detail").attachPatternMatched(this._onProductMatched, this);
        },
        onRouteMatched:function(oEvent){
            debugger
            var getGotten={key:oEvent.getParameter("arguments").dispKey};
            var sendKeytoDetailDetail= new sap.ui.model.json.JSONModel(getGotten);
            this.getView().setModel(sendKeytoDetailDetail, "sendKeytoDetailDetail");
        },
        onGo: function(){
        var key2Det=this.getView().getModel("sendKeytoDetailDetail").getData().key;
         this.oRouter.navTo("DetailDetail", {dispKey:key2Det,layout: library.LayoutType.ThreeColumnsMidExpanded});

        },
        openAddExFragment: async function () {
            debugger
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
            var keyData = [];
            if (evClick.getSource().getId().includes("multiInputPrompt")) {
                keyData = [
                    {
                        fragmentName: "Prompt Key select",
                        syskey: "Prompt_ID1",
                        desc: "1Prompt Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    },
                    {
                        fragmentName: "Prompt Key select",
                        syskey: "Prompt_ID2",
                        desc: "2Prompt Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    },
                    {
                        fragmentName: "Prompt Key select",
                        syskey: "Prompt_ID3",
                        desc: "3Prompt Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    },
                    {
                        fragmentName: "Prompt Key select",
                        syskey: "Prompt_ID4",
                        desc: "4Prompt Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    },
                    {
                        fragmentName: "Prompt Key select",
                        syskey: "Prompt_ID5",
                        desc: "5Prompt Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    }
                ];
            } else {
                keyData = [
                    {
                        fragmentName: "System Key select",
                        syskey: "BusD_Transversal-1",
                        desc: "1Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    },
                    {
                        fragmentName: "System Key select",
                        syskey: "BusD_Transversal-5",
                        desc: "5Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    },
                    {
                        fragmentName: "System Key select",
                        syskey: "BusD_Transversal-2",
                        desc: "2Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    },
                    {
                        fragmentName: "System Key select",
                        syskey: "BusD_Transversal-3",
                        desc: "3Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    },
                    {
                        fragmentName: "System Key select",
                        syskey: "BusD_Transversal-4",
                        desc: "4Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim. Donec pede justo, fringilla vel, aliquet nec, vulputate eget, arcu. In enim justo, rhoncus ut, imperdiet a, venenatis vitae, justo. Nullam dictum felis eu pede mollis pretium. Integer tincidunt. Cras dapibus."
                    }
                ];
            }
            var systemKeysModel = new sap.ui.model.json.JSONModel(keyData);
            this.getView().setModel(systemKeysModel, "systemKeysModel");
            if (!this.sysKeySelFr) {
                this.sysKeySelFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.SystemKeySelection"
                }).then(function (oDialog) {
                    this.sysKeySelFr = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {

                this.sysKeySelFr.open(); // Reuse the existing instance
            }
        },
        closeSysKeyFr: function () {
            for (var i = 0; i < this.getView().getDependents().length; i++) {
                if (this.getView().getDependents()[i].isOpen()) {
                    this.getView().getDependents()[i].close();
                }
            }
        },
        onlistSysKeySel: function (selKeySys) {
            debugger
            var descToExpanded = {};
            //Prompt
            if (this.getView().getModel("systemKeysModel").oData[0].fragmentName.includes("Prompt")) {
                this.getView().byId("multiInputPrompt").setValue(selKeySys.getSource().getProperty("title"));
                this.getView().byId("descTxtAreaPrompt").setValue(selKeySys.getSource().getProperty("description"));
                descToExpanded = { exTxt: selKeySys.getSource().getProperty("description") };
                this.getView().byId("editPrm").setVisible(true);
                this.getView().byId("multiInputPrompt").setEnabled(false);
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
            debugger
            if (!this.expandedTextFr) {
                this.expandedTextFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.expandedMsg"
                }).then(function (oDialog) {
                    this.expandedTextFr = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    if (ev.getSource().getId().includes("sysExpand")) {
                        debugger
                        this.getView().getModel("expModel").setProperty("/exTxt", this.getView().byId("descTxtArea").getValue());
                    } else {
                        this.getView().getModel("expModel").setProperty("/exTxt", this.getView().byId("descTxtAreaPrompt").getValue());

                    }
                    this.getView().getModel("expModel").refresh();
                    oDialog.open();
                }.bind(this));
            } else {
                if (ev.getSource().getId().includes("sysExpand")) {
                    debugger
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
            this.getView().getModel("expModel").setProperty("/exTxt", "");
        },
        addKey: function (eveKey) {
            debugger
            if (eveKey.getSource().getId().includes("sysAdd")) {
                this.getView().byId("saveSysBtn").setVisible(true);
                this.getView().byId("deleteSysBtn").setVisible(true);
                this.getView().byId("addExBtn").setVisible(false);
                this.getView().byId("editSys").setVisible(false);
                this.getView().byId("descTxtArea").setValue("");
                this.getView().byId("multiInputSystem").setValue("BusD_");
                this.getView().byId("multiInputSystem").setEnabled(true);
                this.getView().byId("descTxtArea").setEditable(true);
            } else {
                this.getView().byId("savePrm").setVisible(true);
                this.getView().byId("deletePrmBtn").setVisible(true);
                this.getView().byId("editPrm").setVisible(false);
                this.getView().byId("descTxtAreaPrompt").setValue("");    
                this.getView().byId("multiInputPrompt").setValue("Prompt_ID");
            }
        },
        deleteSysPrompt: function (eveBtn) {
            if (eveBtn.getSource().getId().includes("deleteSysBtn")) {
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
        openSettings: async function(){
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
        onSystemPromptEdit : function(){
            debugger
            this.getView().byId("descTxtArea").setEditable(true);
            this.getView().byId("saveSysBtn").setVisible(true);
            this.getView().byId("editSys").setVisible(false);
            this.getView().byId("multiInputSystem").setEnabled(false);
            this.getView().byId("deleteSysBtn").setVisible(true);
        },
        saveSys: function(){
            this.getView().byId("descTxtArea").setEditable(false);
            this.getView().byId("multiInputSystem").setEnabled(false);
            this.getView().byId("saveSysBtn").setVisible(false);
            this.getView().byId("editSys").setVisible(true);
            this.getView().byId("deleteSysBtn").setVisible(true);
        },
        selChangeDoc :function(eveSelVal){
            debugger
            this.getView().byId("docNameText").setVisible(true);
            this.getView().byId("viewDocBtn").setVisible(true);
            this.getView().byId("docNameText").setText(eveSelVal.getParameters().selectedItem.getProperty("text"));
        },
        viewDoc: async function(){
             if (!this.viewDocFr) {
                this.viewDocFr = await this.loadFragment({
                    name: "aidevcp.ns.project1.fragment.ViewDocument"
                }).then(function (oDialog) {
                    this.viewDocFr = oDialog; // Store the dialog instance
                    this.getView().addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {
                this.viewDocFr.open(); // Reuse the existing instance
            }
        },
        addPromptFr: async function(evePrm){
            // var edDataPrompt = {
            //     chged: { "ifedit": "" }
            // };
            // if (evePrm.getSource().getId().includes("editPrm")) {
            //     this.getView().getModel("expModel").setProperty("/ifedit",false );
            // }
            // var promptAddEditable = new sap.ui.model.json.JSONModel(edDataPrompt);
            // this.getView().setModel(promptAddEditable, "promptAddEditable");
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
       editPrompt: function(){
        this.getView().byId("savePrm").setVisible(true);
        this.getView().byId("descTxtAreaPrompt").setEditable(true);
        this.getView().byId("editPrm").setVisible(false);
        this.getView().byId("deletePrmBtn").setVisible(true);
       },
       savePrompt :function(){
        this.getView().byId("savePrm").setVisible(false);
        
         this.getView().byId("multiInputPrompt").setEnabled(false);
          this.getView().byId("descTxtAreaPrompt").setEditable(false);
          this.getView().byId("deletePrmBtn").setVisible(true);
       },
       savePromptFr: function(){
        this.closeSysKeyFr();
        this.getView().byId("multiInputPrompt").setEnabled(false);
          this.getView().byId("descTxtAreaPrompt").setEditable(false);
          this.getView().byId("deletePrmBtn").setVisible(true);
          this.getView().byId("editPrm").setVisible(true);
       }

    });
});