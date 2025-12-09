/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 99.99029973809293, "KoPercent": 0.00970026190707149};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8282857719294313, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9009433962264151, 500, 1500, "http://localhost:1080/cgi-bin/welcome.pl?signOff=1"], "isController": false}, {"data": [0.0, 500, 1500, "Test"], "isController": true}, {"data": [0.8926822241428983, 500, 1500, "http://localhost:1080/cgi-bin/login.pl?intro=true"], "isController": false}, {"data": [0.8923721467783877, 500, 1500, "http://localhost:1080/cgi-bin/nav.pl?page=menu&in=flights"], "isController": false}, {"data": [0.8952985289875973, 500, 1500, "http://localhost:1080/cgi-bin/welcome.pl?page=search"], "isController": false}, {"data": [0.8871668597914253, 500, 1500, "http://localhost:1080/cgi-bin/reservations.pl?page=welcome"], "isController": false}, {"data": [0.8916471962616822, 500, 1500, "http://localhost:1080/cgi-bin/reservations.pl"], "isController": false}, {"data": [1.0, 500, 1500, "http://localhost:1080/WebTours/home.html"], "isController": false}, {"data": [0.8199255654165474, 500, 1500, "http://localhost:1080/cgi-bin/login.pl"], "isController": false}, {"data": [0.8899913718723037, 500, 1500, "http://localhost:1080/cgi-bin/nav.pl?page=menu&in=home"], "isController": false}, {"data": [0.9026050917702783, 500, 1500, "http://localhost:1080/cgi-bin/nav.pl?in=home"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 41236, 4, 0.00970026190707149, 512.9642060335584, 0, 14133, 292.0, 368.0, 394.0, 460.0, 68.74064393093262, 133.2149337162098, 41.139844593921595], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["http://localhost:1080/cgi-bin/welcome.pl?signOff=1", 3392, 0, 0.0, 431.39416273584726, 87, 1860, 309.0, 994.0, 1190.0, 1455.9100000000021, 5.718958380752468, 5.724543301046172, 2.9209133136069734], "isController": false}, {"data": ["Test", 3373, 3, 0.08894159501927068, 5915.406759561211, 2807, 25826, 3449.0, 15204.8, 22162.6, 23921.979999999996, 5.623138054457583, 130.84328354982054, 40.38884803763235], "isController": true}, {"data": ["http://localhost:1080/cgi-bin/login.pl?intro=true", 3471, 0, 0.0, 456.5257850763468, 100, 8353, 325.0, 1025.8000000000002, 1150.7999999999993, 1379.2799999999997, 5.802310225506093, 6.5389332733279275, 2.9578182985490042], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/nav.pl?page=menu&in=flights", 3461, 0, 0.0, 446.48223056919863, 54, 2121, 318.0, 1036.6000000000004, 1170.0, 1418.7600000000002, 5.7977957989851765, 9.902682155863713, 3.0008122787716243], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/welcome.pl?page=search", 3467, 1, 0.02884338044418806, 416.90827805018847, 78, 1802, 302.0, 929.4000000000005, 1075.0, 1347.8800000000015, 5.801122074549522, 4.775537245897635, 2.9742080948618153], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/reservations.pl?page=welcome", 3452, 2, 0.05793742757821553, 482.25955967554984, 147, 2047, 345.0, 1075.0, 1221.35, 1455.4699999999998, 5.788954701261764, 25.540381134833005, 3.00188959606445], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/reservations.pl", 10272, 0, 0.0, 473.62461059190093, 106, 2044, 338.0, 1071.0, 1225.0, 1509.0800000000017, 17.251137396106067, 46.827657697723865, 13.515061209040725], "isController": false}, {"data": ["http://localhost:1080/WebTours/home.html", 3373, 0, 0.0, 57.19003854135771, 0, 327, 56.0, 64.0, 67.0, 96.25999999999976, 5.704823984277485, 9.248054505762328, 3.0139743901309757], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/login.pl", 3493, 0, 0.0, 1526.477812768398, 62, 14133, 277.0, 6377.399999999997, 11441.999999999995, 12767.14, 5.823316606371805, 5.8915585978527245, 4.003530166880616], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/nav.pl?page=menu&in=home", 3477, 1, 0.028760425654299683, 450.00977854472234, 111, 1796, 318.0, 1032.2000000000003, 1174.1, 1429.5399999999986, 5.801033074397373, 9.906543039135702, 2.9854926076244297], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/nav.pl?in=home", 3378, 0, 0.0, 442.45145056246173, 116, 1922, 320.0, 1035.1, 1194.0499999999997, 1445.21, 5.7036050228194854, 9.772250211901254, 3.035610095152949], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["500/Internal Server Error", 4, 100.0, 0.00970026190707149], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 41236, 4, "500/Internal Server Error", 4, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/welcome.pl?page=search", 3467, 1, "500/Internal Server Error", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/reservations.pl?page=welcome", 3452, 2, "500/Internal Server Error", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/nav.pl?page=menu&in=home", 3477, 1, "500/Internal Server Error", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
