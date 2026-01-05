sap.ui.define(
  [
    "sap/ui/thirdparty/jquery",
    "sap/m/MessageToast",
    "sap/ui/core/mvc/Controller",
    "sap/base/Log",
    "sap/m/MessageBox",
  ],
  function (jQuery, MessageToast, Controller, Log, MessageBox) {
    "use strict";

    return Controller.extend("proyectofinal.controller.ShowEmployee", {
      onInit: function () {
        var oModel = this.getOwnerComponent().getModel("modeloOdata");

        var oAscensoModel = new sap.ui.model.json.JSONModel({
          Amount: "",
          CreationDate: null,
          Comments: "",
        });
        this.getView().setModel(oAscensoModel, "ascenso");

        this._selectedUserContext = null;
      },

      onAfterRendering: function () {
        var oSplitCont = this.getSplitContObj(),
          ref = oSplitCont.getDomRef() && oSplitCont.getDomRef().parentNode;

        if (ref && !ref._sapUI5HeightFixed) {
          ref._sapUI5HeightFixed = true;
          while (ref && ref !== document.documentElement) {
            var $ref = jQuery(ref);
            if ($ref.attr("data-sap-ui-root-content")) {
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
        const oCtx = oEvent.getSource().getBindingContext("modeloOdata");
        this._selectedUserContext = oCtx;
        const oSplitCont = this.byId("SplitContDemo");
        oSplitCont.toDetail(this.byId("detailDetail"));
        this.getView().bindElement({
          path: oCtx.getPath(),
          model: "modeloOdata",
        });

        var oOData = this.getView().getModel("modeloOdata");
        var sEmployeeId = oCtx.getProperty("EmployeeId");
        var sSapId = oCtx.getProperty("SapId");

        oOData.read("/Salaries", {
          filters: [
            new sap.ui.model.Filter(
              "EmployeeId",
              sap.ui.model.FilterOperator.EQ,
              sEmployeeId
            ),
            new sap.ui.model.Filter(
              "SapId",
              sap.ui.model.FilterOperator.EQ,
              sSapId
            ),
          ],
          success: function (oData) {
            console.log("Salary caricati:", oData.results);

            var oTimeline = this.byId("idTimeline");
            oTimeline.destroyContent();
            oData.results.forEach(function (oSalary) {
              oTimeline.addContent(
                new sap.suite.ui.commons.TimelineItem({
                  dateTime: oSalary.CreationDate,
                  title: oSalary.Amount + " " + oSalary.Waers,
                  text: oSalary.Comments,
                })
              );
            });
          }.bind(this),
          error: function (oError) {
            console.error("Errore nel leggere i salary:", oError);
          },
        });
      },

      onPressDetailBack: function () {
        this.getSplitContObj().backDetail();
      },

      backButton: function () {
        var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
        oRouter.navTo("RouteView1", {});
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
              and: false,
            })
          );
        }
        const oTable = this.byId("table");
        const oBinding = oTable.getBinding("items");
        oBinding.filter(aFilter);
      },
      onDarDeBaja: function () {
        if (!this._selectedUserContext) {
          return sap.m.MessageBox.warning("Ningún usuario seleccionado.");
        }

        var oCtx = this._selectedUserContext;
        var sEmployeeId = oCtx.getProperty("EmployeeId");
        var sSapId = oCtx.getProperty("SapId");
        var sPath = `/Users(EmployeeId='${sEmployeeId}',SapId='${sSapId}')`;
        var oOData = this.getView().getModel("modeloOdata");
        var that = this;

        sap.m.MessageBox.confirm("¿Está seguro de eliminar el usuario?", {
          title: "Confirmación",
          onClose: function (oAction) {
            if (oAction === sap.m.MessageBox.Action.OK) {
              oOData.remove(sPath, {
                success: function () {
                  sap.m.MessageBox.success("Usuario eliminado correctamente");
                  that.getSplitContObj().backDetail();
                  that._selectedUserContext = null;
                },
                error: function (oError) {
                  sap.m.MessageBox.error("Error eliminando el usuario");
                  console.error(oError);
                },
              });
            }
          },
        });
      },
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
            Comments: "",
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
          EmployeeId: this._selectedUserContext.getProperty("EmployeeId"),
        };

        console.log("Payload OData: ", oPayload);

        var oModel = this.getView().getModel("modeloOdata");
        oModel.create("/Salaries", oPayload, {
          success: function () {
            MessageToast.show("Ascenso creato con successo!");
            oDialog.close();
            var oAscensoModel = this.getView().getModel("ascenso");
            if (oAscensoModel) {
              oAscensoModel.setData({
                Amount: "",
                CreationDate: null,
                Comments: "",
              });
            }

            var oTimeline = this.byId("idTimeline");
            oTimeline.addContent(
              new sap.suite.ui.commons.TimelineItem({
                dateTime: sCreationDate,
                title: oPayload.Amount,
                text: oPayload.Comments,
              })
            );
          }.bind(this),
          error: function (oError) {
            console.error("Errore al creare l'ascenso:", oError);
            MessageBox.error("Errore al creare l'ascenso");
          },
        });
      },
      onBeforeUploadStarts: function (oEvent) {
        var oItem = oEvent.getParameter("item");
        var sToken = this.getOwnerComponent()
          .getModel("modeloOdata")
          .getSecurityToken();

        oItem.addHeaderField(
          new sap.ui.core.Item({
            key: "x-csrf-token",
            text: sToken,
          })
        );

        var oContext = this.getView().getBindingContext("modeloOdata").getObject();

        oItem.addHeaderField(
          new sap.ui.core.Item({
            key: "slug",
            text:
              oContext.SapId +
              ";" +
              oContext.EmployeeId +
              ";" +
              oItem.getFileName(),
          })
        );

        MessageToast.show("Iniciando subida: " + oItem.getFileName());
      },

      onUploadCompleted: function (oEvent) {
        var iStatus = oEvent.getParameter("status");
        var oBundle = this.getView().getModel("i18n").getResourceBundle();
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
        var oModel = this.getView().getModel("modeloOdata");
        var oContext = oItem.getBindingContext("modeloOdata");

        if (!oContext) {
          console.error("BindingContext non trovato");
          return;
        }

        var sPath = oContext.getPath();

        oModel.remove(sPath, {
          success: function () {
            sap.m.MessageToast.show("Attachment eliminato correttamente");
          },
          error: function (oError) {
            sap.m.MessageBox.error("Errore nell'eliminazione");
          },
        });
      },

      onOpenPressed: function (oEvent) {
        oEvent.preventDefault();

        var oItem = oEvent.getSource();
        var oCtx = oItem.getBindingContext("modeloOdata");

        if (!oCtx) return;

        var oModel = this.getView().getModel("modeloOdata");

        var sUrl =
          oModel.sServiceUrl +
          "/Attachments(" +
          "AttId='" +
          oCtx.getProperty("AttId") +
          "'," +
          "SapId='" +
          oCtx.getProperty("SapId") +
          "'," +
          "EmployeeId='" +
          oCtx.getProperty("EmployeeId") +
          "'" +
          ")/$value";

        var xhr = new XMLHttpRequest();

        xhr.open("GET", sUrl, true);
        xhr.responseType = "blob";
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

        var oDate = new Date(sDate);
        var oOptions = { day: "numeric", month: "long", year: "numeric" };

        return oDate.toLocaleDateString(undefined, oOptions);
      },
    });
  }
);
