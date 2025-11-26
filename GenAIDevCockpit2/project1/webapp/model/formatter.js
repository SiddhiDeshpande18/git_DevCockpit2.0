sap.ui.define([], () => {
    "use strict";

    return {

        setVisibility: function (frName) {
            
            if (frName === "admin") {
                return true;
            } else if (frName === "user") {
                return true;
            } else {
                return false;
            }
        },
        setIcon: function (fileType) {
            
            if (fileType == "pdf") {
                return "sap-icon://pdf-attachment";
            } else if (fileType == "xls") {
                return "sap-icon://excel-attachment";
            } else if (fileType == "doc" || fileType == "docx") {
                return "sap-icon://document-text";
            } else {
                return "sap-icon://document"
            }
        },
        formatModelUsage: function (modelName, tokensUsed) {
            if (modelName == null || modelName === "") {
                return "0"
            }
            return modelName + " - " + tokensUsed;
        },
        listLogTablevisibilityUA: function(typeRole){
            
            if(typeRole=="admin" || typeRole=="user"){
                return true;
            }else{
                return false;
            }
        },
        userLogListTitle: function(fragName){
            if(fragName=="user"){
                return "User List Log";
            }else if(fragName=="admin"){
                return "Admin Log List";
            }else if(fragName=="promptlibpr"){
                return "Prompt Library";
            }else if(fragName=="knowlB"){
                return "Knowledge Base";
            }
        }
    };
});