sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/core/Fragment"
], (BaseController, Fragment) => {
	"use strict";

	return BaseController.extend("aidevcp.ns.project1.controller.App", {
		onInit() {
			const url = "https://capgemini-service-sas---medallion-cg-pbs-genai-dev-gen-2046ba58.cfapps.eu10-004.hana.ondemand.com/aidevcpnsproject1/index.html";
			window.open(url, "_blank");
			this.oOwnerComponent = this.getOwnerComponent();
			this.oRouter = this.oOwnerComponent.getRouter();
			this.oRouter.attachRouteMatched(this.onRouteMatched, this);
		},
		onRouteMatched: function (oEvent) {
			var sRouteName = oEvent.getParameter("name"),
				oArguments = oEvent.getParameter("arguments");

			// Save the current route name
			this.currentRouteName = sRouteName;
			//this.currentProduct = oArguments.product;
		},
		onStateChanged: function (oEvent) {
			var bIsNavigationArrow = oEvent.getParameter("isNavigationArrow"),
				sLayout = oEvent.getParameter("layout");
			sLayout = "TwoColumnsMidExpanded";

			// Replace the URL with the new layout if a navigation arrow was used
			if (bIsNavigationArrow) {
				this.oRouter.navTo(this.currentRouteName, { layout: sLayout }, true);
			}
		},
		onExit: function () {
			this.oRouter.detachRouteMatched(this.onRouteMatched, this);
		}

	});
});