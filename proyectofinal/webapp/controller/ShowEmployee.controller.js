sap.ui.define(
    [
        "sap/ui/thirdparty/jquery",
        "sap/m/MessageToast",
        "sap/ui/core/mvc/Controller",
        "sap/base/Log",
        "sap/ui/model/json/JSONModel",
        "sap/ui/Device",
        "sap/ui/model/Filter",
        "sap/ui/model/FilterOperator",
        "sap/m/upload/Uploader",
        "sap/m/MessageBox",
        "sap/ui/core/Item"
    ],
    function (
        jQuery,
        MessageToast,
        Controller,
        Log,
        JSONModel,
        Device,
        Filter,
        FilterOperator,
        Uploader,
        MessageBox,
        Item
    ) {
        "use strict";

        return Controller.extend("proyectofinal.controller.ShowEmployee", {
            onInit: function () {



                // Modello OData principale
                var oModel = this.getOwnerComponent().getModel("Hola");



                // JSONModel per eventuali dati temporanei
                var oAscensoModel = new sap.ui.model.json.JSONModel({
                    Amount: "",
                    CreationDate: null,
                    Comments: ""
                });
                this.getView().setModel(oAscensoModel, "ascenso");

                // Variabile per salvare l'utente selezionato
                this._selectedUserContext = null;
            },

            onAfterRendering: function () {
                var oSplitCont = this.getSplitContObj(),
                    ref = oSplitCont.getDomRef() && oSplitCont.getDomRef().parentNode;
                // set all parent elements to 100% height, this should be done by app developer, but just in case
                if (ref && !ref._sapUI5HeightFixed) {
                    ref._sapUI5HeightFixed = true;
                    while (ref && ref !== document.documentElement) {
                        var $ref = jQuery(ref);
                        if ($ref.attr("data-sap-ui-root-content")) {
                            // Shell as parent does this already
                            break;
                        }
                        if (!ref.style.height) {
                            ref.style.height = "100%";
                        }
                        ref = ref.parentNode;
                    }
                }
            },
            onNavToDetails: function (oEvent) {
                // 1) Contesto della riga cliccata
                const oCtx = oEvent.getSource().getBindingContext("Hola");

                // ⭐ Salvo l’utente selezionato
                this._selectedUserContext = oCtx;

                // 2) Navigazione verso la pagina di dettaglio
                const oSplitCont = this.byId("SplitContDemo");
                oSplitCont.toDetail(this.byId("detailDetail"));

                // 3) Bind della pagina di dettaglio all'utente
                this.getView().bindElement({
                    path: oCtx.getPath(),
                    model: "Hola",
                });



                // 5) Leggi dal modello OData i salary del singolo utente
                var oOData = this.getView().getModel("Hola");
                var sEmployeeId = oCtx.getProperty("EmployeeId");
                var sSapId = oCtx.getProperty("SapId");

                oOData.read("/Salaries", {
                    filters: [
                        new sap.ui.model.Filter("EmployeeId", sap.ui.model.FilterOperator.EQ, sEmployeeId),
                        new sap.ui.model.Filter("SapId", sap.ui.model.FilterOperator.EQ, sSapId)
                    ],
                    success: function (oData) {
                        console.log("Salary caricati:", oData.results);

                        // Bind dinamico dei salary al Timeline
                        var oTimeline = this.byId("idTimeline");
                        oTimeline.destroyContent(); // pulisce eventuali timeline item precedenti

                        oData.results.forEach(function (oSalary) {
                            oTimeline.addContent(new sap.suite.ui.commons.TimelineItem({
                                dateTime: oSalary.CreationDate,
                                title: oSalary.Amount + " " + oSalary.Waers,
                                text: oSalary.Comments
                            }));
                        });
                    }.bind(this),
                    error: function (oError) {
                        console.error("Errore nel leggere i salary:", oError);
                    }
                });
            },

            onPressDetailBack: function () {
                this.getSplitContObj().backDetail();
            },

            backButton: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("RouteView1", { });
            },

            onPressMasterBack: function () {
                this.getSplitContObj().backMaster();
            },
            getSplitContObj: function () {
                var result = this.byId("SplitContDemo");
                if (!result) {
                    Log.error("SplitApp object can't be found");
                }
                return result;
            },

            onFilterInvoices(oEvent) {
                // build filter array
                const aFilter = [];
                const sQuery = oEvent.getParameter("query");

                if (sQuery) {
                    aFilter.push(
                        new sap.ui.model.Filter({
                            filters: [
                                new sap.ui.model.Filter(
                                    "LastName",
                                    sap.ui.model.FilterOperator.Contains,
                                    sQuery
                                ),
                                new sap.ui.model.Filter(
                                    "FirstName",
                                    sap.ui.model.FilterOperator.Contains,
                                    sQuery
                                ),
                                new sap.ui.model.Filter(
                                    "Dni",
                                    sap.ui.model.FilterOperator.Contains,
                                    sQuery
                                ),
                            ],
                            and: false, // OR search
                        })
                    );
                }

                // filter binding
                const oTable = this.byId("table");
                const oBinding = oTable.getBinding("items");
                oBinding.filter(aFilter);
            },
            onDarDeBaja: function () {

                // Se NON hai cliccato nessun utente
                if (!this._selectedUserContext) {
                    return sap.m.MessageBox.warning("Ningún usuario seleccionado.");
                }

                var oCtx = this._selectedUserContext;

                var sEmployeeId = oCtx.getProperty("EmployeeId");
                var sSapId = oCtx.getProperty("SapId");

                var sPath = `/Users(EmployeeId='${sEmployeeId}',SapId='${sSapId}')`;

                var oOData = this.getView().getModel("Hola");

                var that = this;

                sap.m.MessageBox.confirm("¿Está seguro de eliminar el usuario?", {
                    title: "Confirmación",
                    onClose: function (oAction) {

                        if (oAction === sap.m.MessageBox.Action.OK) {

                            oOData.remove(sPath, {
                                success: function () {
                                    sap.m.MessageBox.success("Usuario eliminado correctamente");

                                    // Torna alla lista
                                    that.getSplitContObj().backDetail();

                                    // Svuoto selezione salvata
                                    that._selectedUserContext = null;
                                },
                                error: function (oError) {
                                    sap.m.MessageBox.error("Error eliminando el usuario");
                                    console.error(oError);
                                }
                            });

                        }
                    }
                });
            }
            ,
            onAscender: function () {
                if (!this._oAscenderDialog) {
                    this._oAscenderDialog = sap.ui.xmlfragment(
                        "proyectofinal.Fragmentos.Ascender",
                        this
                    );
                    this.getView().addDependent(this._oAscenderDialog);
                }
                this._oAscenderDialog.open();
            },

            onCancelPress: function () {
                
                    this._oAscenderDialog.close();
                     var oAscensoModel = this.getView().getModel("ascenso");
                        if (oAscensoModel) {
                            oAscensoModel.setData({
                                Amount: "",
                                CreationDate: null,
                                Comments: ""
                            });
                        }
                
            },

            onOkPress: function () {
                if (!this._selectedUserContext) {
                    MessageBox.error("Nessun Employee selezionato!");
                    return;
                }

                var oDialog = this._oAscenderDialog;
                var oData = this.getView().getModel("ascenso").getData();

                console.log("=== onOkPress ===");
                console.log("Dati inseriti: ", oData);

                // Converte la data in formato OData corretto (yyyy-MM-ddTHH:mm:ss)
                var sCreationDate = null;
                if (oData.CreationDate) {
                    var oDate = new Date(oData.CreationDate);
                    if (!isNaN(oDate)) {
                        sCreationDate = oDate.toISOString();
                    }
                }

                var oPayload = {
                    Amount: parseFloat(oData.Amount).toFixed(2),
                    CreationDate: new Date(),
                    Comments: oData.Comments,
                    SapId: this._selectedUserContext.getProperty("SapId"),
                    EmployeeId: this._selectedUserContext.getProperty("EmployeeId")
                };

                console.log("Payload OData: ", oPayload);

                var oModel = this.getView().getModel("Hola");
                oModel.create("/Salaries", oPayload, {
                    success: function () {
                        MessageToast.show("Ascenso creato con successo!");
                        oDialog.close();
                         var oAscensoModel = this.getView().getModel("ascenso");
                            if (oAscensoModel) {
                                oAscensoModel.setData({
                                    Amount: "",
                                    CreationDate: null,
                                    Comments: ""
                                });
                            }
                        // Aggiorna la timeline aggiungendo il nuovo salary
                        var oTimeline = this.byId("idTimeline");
                        oTimeline.addContent(new sap.suite.ui.commons.TimelineItem({
                            dateTime: sCreationDate,
                            title: oPayload.Amount,
                            text: oPayload.Comments
                        }));
                    }.bind(this),
                    error: function (oError) {
                        console.error("Errore al creare l'ascenso:", oError);
                        MessageBox.error("Errore al creare l'ascenso");
                    }
                });
            },
            onBeforeUploadStarts: function (oEvent) {
                var oItem = oEvent.getParameter("item");
                var sToken = this.getOwnerComponent().getModel("Hola").getSecurityToken();

                oItem.addHeaderField(
                    new sap.ui.core.Item({
                        key: 'x-csrf-token',
                        text: sToken // instead of 'value'
                    })
                );

                var oContext = this.getView().getBindingContext("Hola").getObject();

                oItem.addHeaderField(
                    new sap.ui.core.Item({
                        key: 'slug',
                        text: oContext.SapId + ";" + oContext.EmployeeId + ";" + oItem.getFileName() // instead of 'value'
                    })
                );

                MessageToast.show("Iniciando subida: " + oItem.getFileName());
            },

            onUploadCompleted: function (oEvent) {
                var iStatus = oEvent.getParameter("status");
                var oBundle = this.getView().getModel("i18n").getResourceBundle();

                // Obtener mensajes desde i18n
                var sMensajeExito = oBundle.getText("UploadSuccess");
                var sMensajeError = oBundle.getText("UploadError");

                if (iStatus >= 200 && iStatus < 300) {
                    MessageToast.show(sMensajeExito);
                    this.byId("UploadSetDetail").getBinding("items").refresh();
                } else {
                    MessageToast.show(sMensajeError);
                }
            },
            onRemoveUpload: function (oEvent) {
                var oItem = oEvent.getParameter("item");
                var oModel = this.getView().getModel("Hola");
                var oContext = oItem.getBindingContext("Hola");

                if (!oContext) {
                    console.error("BindingContext non trovato");
                    return;
                }

                var sPath = oContext.getPath(); // esempio: "/Attachments('1','SAP123','E001')"

                oModel.remove(sPath, {
                    success: function () {
                        sap.m.MessageToast.show("Attachment eliminato correttamente");
                    },
                    error: function (oError) {
                        sap.m.MessageBox.error("Errore nell'eliminazione");
                    }
                });
            },

onOpenPressed: function (oEvent) {
    oEvent.preventDefault();

    var oItem = oEvent.getSource();
    var oCtx  = oItem.getBindingContext("Hola");
    if (!oCtx) return;

    var oModel = this.getView().getModel("Hola");

    var sUrl = oModel.sServiceUrl +
        "/Attachments(" +
        "AttId='" + oCtx.getProperty("AttId") + "'," +
        "SapId='" + oCtx.getProperty("SapId") + "'," +
        "EmployeeId='" + oCtx.getProperty("EmployeeId") + "'" +
        ")/$value";

    var xhr = new XMLHttpRequest();
    xhr.open("GET", sUrl, true);
    xhr.responseType = "blob"; // 🔑 PDF OK

    // passa i cookie SAP
    xhr.withCredentials = true;

    xhr.onload = function () {
        if (xhr.status !== 200) {
            sap.m.MessageToast.show("Errore download PDF");
            return;
        }

        var blob = xhr.response;
        var sName = oItem.getFileName();

        var a = document.createElement("a");
        a.style.display = "none";
        a.href = URL.createObjectURL(blob);
        a.download = sName;

        document.body.appendChild(a);
        a.click();

        setTimeout(function () {
            URL.revokeObjectURL(a.href);
            document.body.removeChild(a);
        }, 0);
    };

    xhr.onerror = function () {
        sap.m.MessageToast.show("Errore di rete");
    };

    xhr.send();
},
formatDate: function (sDate) {
    if (!sDate) return "";

    // converte la stringa OData in oggetto Date
    var oDate = new Date(sDate);

    // opzioni: giorno numero, mese scritto, anno
    var oOptions = { day: "numeric", month: "long", year: "numeric" };

    // formatta secondo locale dell'utente
    return oDate.toLocaleDateString(undefined, oOptions);
}

     







        });
    });

