sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"aidevcp/ns/project1/model/models",
	"aidevcp/ns/project1/util/Utility",
], function (Controller, models, Utility) {
	"use strict";

	return Controller.extend("aidevcp.ns.project1.controller.DetailDetail", {
		onInit: function () {

			var oOwnerComponent = this.getOwnerComponent();

			this.oRouter = oOwnerComponent.getRouter();
			this.oModel = oOwnerComponent.getModel();
			this.historyClose();
			this.getView().byId("aiResponsePanel").setVisible(false);
			////history
			var oHistoryModel = models.createHistoryModel();
			this.getView().setModel(oHistoryModel, "historyModel");
			this.airespText = "";
			console.log("History Model data in View1.controller.js:", oHistoryModel.getData());
			this.oRouter.getRoute("DetailDetail").attachPatternMatched(this._onPatternMatch, this);
		},

		_onPatternMatch: function (oEvent) {
			//debugger
			var keytobeSet = oEvent.getParameter("arguments").dispKey;
			var name = "";
			//debugger
			var settokentxt = "";
			var selectedAI = oEvent.getParameter("arguments").aimodel;
			var tokenData = this.getView().getModel("TokenLimit").oData;
			if (keytobeSet == "displayAI") {
				this.getView().byId("aiResponsePanel").setVisible(true);
			} else {
				switch (keytobeSet) {
					case "bdPMO":
						name = "Business discussion/PMO";
						settokentxt = tokenData.BS[selectedAI].UsageToken + "/" + tokenData.BS[selectedAI].TotalToken;
						break;
					case "usrCr":
						name = "User Story Creation";
						settokentxt = tokenData.User[selectedAI].UsageToken + "/" + tokenData.User[selectedAI].TotalToken;
						break;
					case "fcFSD":
						name = "Functional Configuration/FSD";
						settokentxt = tokenData.fstoconf[selectedAI].UsageToken + "/" + tokenData.fstoconf[selectedAI].TotalToken;
						break;
					case "osdTSD":
						name = "OSD/TSD";
						settokentxt = tokenData.fstots[selectedAI].UsageToken + "/" + tokenData.fstots[selectedAI].TotalToken;

						break;
					case "cdGen":
						name = "Code Generation";
						settokentxt = tokenData.tstocode[selectedAI].UsageToken + "/" + tokenData.tstocode[selectedAI].TotalToken;

						break;
					case "cdRem":
						name = "Code Remediation";
						settokentxt = tokenData.coderem[selectedAI].UsageToken + "/" + tokenData.coderem[selectedAI].TotalToken;
						break;
					case "cdSum":
						name = "Code Summary";
						settokentxt = tokenData.codesum[selectedAI].UsageToken + "/" + tokenData.codesum[selectedAI].TotalToken;
						break;
					case "tutKey":
						name = "Technical Unit Testing";
						//settokentxt = "/";
						settokentxt = tokenData.tut[selectedAI].UsageToken + "/" + tokenData.tut[selectedAI].TotalToken;

						break;
				}
			}
			this.getView().byId("tokenText").setText(settokentxt);
			var finalKeyGotten = { bindKey: name };
			var bindKeyVal = new sap.ui.model.json.JSONModel(finalKeyGotten);
			this.getView().setModel(bindKeyVal, "bindKeyVal");
		},

		onExit: function () {
			//this.oRouter.getRoute("DetailDetail").detachPatternMatched(this._onPatternMatch, this);
		},
		openHistory: function () {
			this.getView().byId("historyPanel").setVisible(true);
			this.getView().byId("exportHistory").setEnabled(true);
			this.getView().byId("copyHistory").setEnabled(true);
			this.getView().byId("history").setEnabled(false);
			var histM = this.getOwnerComponent().getModel("historyModel");
			this.getView().setModel(histM, "histM");
		},
		historyClose: function () {
			this.getView().byId("historyPanel").setVisible(false);
			this.getView().byId("exportHistory").setEnabled(false);
			this.getView().byId("copyHistory").setEnabled(false);
			this.getView().byId("history").setEnabled(true);
		},
		_addToHistoryLogGeneric: function (sText, sLogKey) {
			var oModel = this.getView().getModel("historyModel");
			var aHistoryLog = oModel.getProperty(sLogKey) || [];

			if (aHistoryLog.length === 0) {
				aHistoryLog.push({ text: "" });
			}

			aHistoryLog.unshift({ text: sText });
			oModel.setProperty(sLogKey, aHistoryLog);
		},
		onCopy: function () {
			this.airespText = this.getOwnerComponent().getModel("airesponseDetailModel").oData.resp;
		},
		onpdfExport: function () {
			//debugger
			var sData = this.getOwnerComponent().getModel("airesponseDetailModel").oData.resp;
			var doc = new jsPDF();
			doc.text(sData, 10, 10); // Add text to the PDF at coordinates (10, 10)
			// 2. Get the PDF as a binary string or Blob
			//    For Base64 conversion, getting it as a data URI (Base64 encoded) is often convenient.
			var pdfDataUri = doc.output('datauristring'); // This directly gives a Base64 encoded string with a data URI prefix

			// If you need just the Base64 part without the data URI prefix:
			var base64String = pdfDataUri.split(',')[1];
			var decodedData = atob(base64String); // Decode Base64 to binary string
			var uint8Array = new Uint8Array(decodedData.length);
			for (var i = 0; i < decodedData.length; i++) {
				uint8Array[i] = decodedData.charCodeAt(i);
			}

			var blob = new Blob([uint8Array], { type: 'application/pdf' });
			var sFileExtension = "pdf";
			var sMimeType = "application/pdf";
			sap.ui.core.util.File.save(blob, "AI Response", sFileExtension, sMimeType);
			var histData = this.getView().getModel("histM").oData;
			var arr1 = [];
			var str = "";
			for (var i = 0; i < histData.length; i++) {
				str = "Prompt:\n" + histData[i].promptHistory + "\n" + "AI Response:\n" + histData[i].aiResponseHistory; arr1.push(g);
				if(str.includes("---")){
					var index=str.charAt("---");
					str.concat("\n",index)
				}				
			}
			var histFinData=arr1.join("");
			histFinData.replaceAll("---","\n")
			doc.text(histFinData, 10, 10)
			var pdfDataUri2 = doc.output('datauristring')
			
			var base64String2 = pdfDataUri2.split(',')[1];
			var decodedData2 = atob(base64String2); // Decode Base64 to binary string
			var uint8Array2 = new Uint8Array(decodedData2.length);
			for (var i = 0; i < decodedData2.length; i++) {
				uint8Array2[i] = decodedData2.charCodeAt(i);
			}

			var blob2 = new Blob([uint8Array], { type: 'application/pdf' });
			sap.ui.core.util.File.save(blob2, "History", sFileExtension, sMimeType);
		}
	});
});