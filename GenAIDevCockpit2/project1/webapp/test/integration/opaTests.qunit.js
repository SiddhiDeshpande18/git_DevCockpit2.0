/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["aidevcp/ns/project1/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
