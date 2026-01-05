sap.ui.define([
    "sap/ui/core/UIComponent",
    "proyectofinal/model/models",
    "sap/ui/model/odata/v2/ODataModel"
], (UIComponent, models, ODataModel) => {
    "use strict";

    return UIComponent.extend("proyectofinal.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // Call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // ✅ Create and set the OData model
            const sServiceUrl = "/sap/opu/odata/sap/ZEMPLOYEES_SRV/";
            const oODataModel = new ODataModel(sServiceUrl, {
                useBatch: true,
                defaultBindingMode: "TwoWay"
            });
            this.setModel(oODataModel, "Hola"); // <- nome "Hola" come nel tuo controller

            // enable routing
            this.getRouter().initialize();
        }
    });
});