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
    "sap/ui/core/routing/History"
], (Controller, fioriLibrary, Fragment, formatter, BusyIndicator, models, Utility, Spreadsheet, File, Device, Filter, Sorter, MessageBox,History) => {
    "use strict";
    const EdmType = fioriLibrary.EdmType;
    return Controller.extend("aidevcp.ns.project1.controller.fragment.KnowledgeBase", {
        formatter: formatter,
        defaultHeaders: {
            "AI-Resource-Group": "default",
            "Content-Security-Policy": "default-src'none'"
        },
        onInit() {
        },
        onNavBack() {
			const oHistory = History.getInstance();
			const sPreviousHash = oHistory.getPreviousHash();

			if (sPreviousHash !== undefined) {
				window.history.go(-1);
			} else {
				const oRouter = this.getOwnerComponent().getRouter();
				oRouter.navTo("View1", {}, true);
			}
		}
             });
});