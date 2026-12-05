const RAW_1 = `1|Darlington Golf Course|Bergen|Northern NJ|277 Campgaw Rd, Mahwah, NJ 07430|County|0|41.0762|-74.1871
2|Old Tappan Golf Course|Bergen|Northern NJ|83 DeWolf Rd, Old Tappan, NJ 07675|Municipal|0|41.0154|-73.9882
3|Orchard Hills Golf Course|Bergen|Northern NJ|404 Paramus Rd, Paramus, NJ 07652|County|0|40.9576|-74.0843
4|Overpeck Golf Course|Bergen|Northern NJ|273 E Cedar Ln, Teaneck, NJ 07666|County|0|40.8845|-73.9968
5|Paramus Golf Course|Bergen|Northern NJ|314 Paramus Rd, Paramus, NJ 07652|Municipal|0|40.9461|-74.0815
6|River Vale Country Club|Bergen|Northern NJ|660 Rivervale Rd, River Vale, NJ 07675|Municipal|0|41.0068|-74.0118
7|Rockleigh Golf Course (Blue/Red/White)|Bergen|Northern NJ|15 Paris Ave, Rockleigh, NJ 07647|County|0|41.0012|-73.9365
8|Soldier Hill Golf Course|Bergen|Northern NJ|99 Palisade Ave, Emerson, NJ 07630|County|0|40.9715|-74.0279
9|Valley Brook Golf Course|Bergen|Northern NJ|15 Rivervale Rd, River Vale, NJ 07675|County|0|40.9854|-74.0156
10|East Orange Golf Course|Essex|Northern NJ|440 Parsonage Hill Rd, Short Hills, NJ 07078|Municipal|1|40.7589|-74.3312
11|Francis A. Byrne Golf Course|Essex|Northern NJ|1100 Pleasant Valley Way, West Orange, NJ 07052|County|1|40.7885|-74.2741
12|Hendricks Field Golf Course|Essex|Northern NJ|220 Franklin Ave, Belleville, NJ 07109|County|1|40.7932|-74.1725
13|Rock Spring Golf Club|Essex|Northern NJ|90 Rock Spring Rd, West Orange, NJ 07052|Municipal|0|40.7712|-74.2638
14|Weequahic Park Golf Course|Essex|Northern NJ|1 Thomas Carmichael Dr, Newark, NJ 07112|County|0|40.7042|-74.2028
15|Skyway Golf Course|Hudson|Northern NJ|515 Duncan Ave, Jersey City, NJ 07306|County|0|40.7335|-74.0934
16|Berkshire Valley Golf Course|Morris|Northern NJ|28 Cozy Lake Rd, Oak Ridge, NJ 07438|County|0|41.0085|-74.5421
17|Bowling Green Golf Club|Morris|Northern NJ|53 Schoolhouse Rd, Oak Ridge, NJ 07438|Daily-Fee|0|41.0234|-74.5162
18|Flanders Valley Golf Course (Blue/Gold/Red/White)|Morris|Northern NJ|81 Pleasant Hill Rd, Flanders, NJ 07836|County|0|40.8482|-74.6915
19|Knoll Country Club East|Morris|Northern NJ|1130 Greenbank Rd, Boonton, NJ 07005|Municipal|1|40.8891|-74.3824
20|Meadows Golf Club|Morris|Northern NJ|79 Two Bridges Rd, Lincoln Park, NJ 07035|Daily-Fee|0|40.9165|-74.2891
21|Mt Freedom Golf|Morris|Northern NJ|1275 Sussex Turnpike, Randolph, NJ 07869|Daily-Fee|0|40.8351|-74.5882
22|Pinch Brook Golf Course|Morris|Northern NJ|234 Ridgedale Ave, Florham Park, NJ 07932|County|1|40.7852|-74.3912
23|Sunset Valley Golf Course|Morris|Northern NJ|47 W Sunset Rd, Pompton Plains, NJ 07444|County|1|40.9642|-74.3168
24|Twin Willows Par 3 Golf Course|Morris|Northern NJ|167 Ryerson Rd, Lincoln Park, NJ 07035|Daily-Fee|0|40.9231|-74.3015
25|Preakness Valley Golf Course (East & West)|Passaic|Northern NJ|209 Totowa Rd, Wayne, NJ 07470|County|0|40.9238|-74.2345
26|Ballyowen Golf Club|Sussex|Northern NJ|137 Wheatsworth Rd, Hamburg, NJ 07419|Daily-Fee|1|41.1685|-74.5682
27|Black Bear Golf Course|Sussex|Northern NJ|138 NJ-23, Franklin, NJ 07416|Daily-Fee|1|41.1325|-74.5812
28|Cascades Golf Club|Sussex|Northern NJ|1 Wild Turkey Way, Hamburg, NJ 07419|Daily-Fee|1|41.1742|-74.5491
29|Crystal Springs Golf Club|Sussex|Northern NJ|1 Wild Turkey Way, Hamburg, NJ 07419|Daily-Fee|1|41.1765|-74.5518
30|Farmstead Golf and Country Club|Sussex|Northern NJ|88 Lawrence Rd, Lafayette, NJ 07848|Daily-Fee|0|41.0962|-74.6985
31|Great Gorge Country Club|Sussex|Northern NJ|414 County Rd 517, Vernon Township, NJ 07462|Daily-Fee|0|41.1895|-74.5182
32|Hidden Acres Golf Course|Sussex|Northern NJ|510 Route 206, Hainesville, NJ 07826|Daily-Fee|0|41.2582|-74.8124
33|High Point Golf Club|Sussex|Northern NJ|342 Shore Dr, Montague, NJ 07827|Daily-Fee|0|41.3185|-74.7642
34|Lake Lackawanna Golf Course|Sussex|Northern NJ|144 Lake Lackawanna Dr, Stanhope, NJ 07874|Daily-Fee|0|40.9312|-74.7025
35|Minerals Golf Club|Sussex|Northern NJ|2 Chamonix Dr, Vernon Township, NJ 07462|Daily-Fee|1|41.1924|-74.5285
36|SkyView Golf Club|Sussex|Northern NJ|226 Lafayette Rd, Sparta, NJ 07871|Daily-Fee|0|41.0642|-74.6485`;
const RAW_2 = `37|Wild Turkey Golf Club|Sussex|Northern NJ|1 Wild Turkey Way, Hamburg, NJ 07419|Daily-Fee|1|41.1721|-74.5462
38|Ash Brook Golf Course & Par 3|Union|Northern NJ|1210 Raritan Rd, Scotch Plains, NJ 07076|County|0|40.6254|-74.3542
39|Galloping Hill Golf Course & Learning Center|Union|Northern NJ|3 Golf Dr, Kenilworth, NJ 07033|County|1|40.6812|-74.2795
40|Hyatt Hills Golf Complex|Union|Northern NJ|1300 Raritan Rd, Clark, NJ 07066|Municipal|1|40.6215|-74.3318
41|Scotch Hills Country Club|Union|Northern NJ|820 Jerusalem Rd, Scotch Plains, NJ 07076|Municipal|0|40.6485|-74.3842
42|Blair Academy Golf Course|Warren|Northern NJ|2 Park St, Blairstown, NJ 07825|Daily-Fee|0|40.9852|-74.9585
43|Fairway Valley Golf Club|Warren|Northern NJ|754 Rte 57, Washington, NJ 07882|Daily-Fee|0|40.7685|-74.9512
44|Harkers Hollow Golf Club|Warren|Northern NJ|950 Uniontown Rd, Phillipsburg, NJ 08865|Daily-Fee|0|40.7285|-75.1242
45|Rock Ridge Golf Course|Warren|Northern NJ|1177 Rockport Rd, Hackettstown, NJ 07840|Daily-Fee|0|40.8185|-74.8412
46|The Architects Golf Club|Warren|Northern NJ|700 Strykers Rd, Phillipsburg, NJ 08865|Daily-Fee|0|40.6942|-75.1385
47|Beaver Brook Country Club|Hunterdon|Central NJ|25 Country Club Dr, Annandale, NJ 08801|Daily-Fee|1|40.6385|-74.8842
48|Heron Glen Golf Course|Hunterdon|Central NJ|110 State Rte 202, Ringoes, NJ 08551|County|0|40.4485|-74.8542
49|High Bridge Hills Golf Club|Hunterdon|Central NJ|203 Cregar Rd, High Bridge, NJ 08829|Municipal|0|40.6742|-74.8812
50|Bunker Hill Golf Course|Mercer|Central NJ|220 Bunker Hill Rd, Princeton, NJ 08540|Daily-Fee|0|40.4215|-74.6342
51|Cranbury Golf Club|Mercer|Central NJ|49 Southfield Rd, West Windsor Township, NJ 08550|Daily-Fee|1|40.3085|-74.5782
52|Hopewell Valley Golf and Country Club|Mercer|Central NJ|114 Pennington-Hopewell Rd, Hopewell, NJ 08525|County|0|40.3642|-74.7785
53|Mercer Oaks Golf Course (East & West)|Mercer|Central NJ|725 Village Rd W, West Windsor Township, NJ 08550|County|0|40.2885|-74.6242
54|Mountain View Golf Course|Mercer|Central NJ|850 Bear Tavern Rd, Ewing Township, NJ 08628|County|0|40.2842|-74.8142
55|Princeton Country Club|Mercer|Central NJ|1 Wheeler Way, Princeton, NJ 08540|County|1|40.3242|-74.6485
56|Clearbrook Golf Club|Middlesex|Central NJ|1 Clearbrook Dr, Monroe Township, NJ 08831|Daily-Fee|0|40.3215|-74.4582
57|Concordia Golf Club|Middlesex|Central NJ|1 Clubhouse Dr, Monroe Township, NJ 08831|Daily-Fee|0|40.3142|-74.4642
58|Meadows at Middlesex|Middlesex|Central NJ|70 Hunters Glen Dr, Plainsboro Township, NJ 08536|County|0|40.3342|-74.5685
59|Old Bridge Golf Club at The Rose|Middlesex|Central NJ|151 Lambertson Rd, Matawan, NJ 07747|Municipal|0|40.4085|-74.2742
60|Plainfield West 9|Middlesex|Central NJ|1591 Woodland Ave, Edison, NJ 08820|Daily-Fee|0|40.5942|-74.3915
61|Raritan Landing Golf Course|Middlesex|Central NJ|491 Sidney Rd, Piscataway, NJ 08854|County|1|40.5342|-74.4742
62|Rutgers University Golf Course|Middlesex|Central NJ|777 Hoes Ln W, Piscataway, NJ 08854|Daily-Fee|0|40.5242|-74.4685
63|Tamarack Golf Course (East & West)|Middlesex|Central NJ|97 Hardenburg Ln, East Brunswick, NJ 08816|County|1|40.4342|-74.4342
64|Bel-Aire Golf Course|Monmouth|Central NJ|3120 Allaire Rd, Wall Township, NJ 07719|County|0|40.1585|-74.0842
65|Charleston Springs Golf Course (North & South)|Monmouth|Central NJ|101 Woodville Rd, Millstone Township, NJ 08535|County|0|40.2242|-74.3742
66|Colts Neck Golf Club|Monmouth|Central NJ|50 Flock Rd, Colts Neck, NJ 07722|Daily-Fee|0|40.2785|-74.1642
67|Cream Ridge Golf Club|Monmouth|Central NJ|181 Rte 539, Cream Ridge, NJ 08514|Daily-Fee|0|40.1342|-74.5142
68|Cruz Golf Country Club|Monmouth|Central NJ|55 Birdsall Rd, Farmingdale, NJ 07727|Daily-Fee|0|40.2042|-74.1742
69|Gambler Ridge Golf Club|Monmouth|Central NJ|121 Burlington Path Rd, Cream Ridge, NJ 08514|Daily-Fee|0|40.1485|-74.4942
70|Hominy Hill Golf Course|Monmouth|Central NJ|92 Mercer Rd, Colts Neck, NJ 07722|County|0|40.2585|-74.1742
71|Howell Park Golf Course|Monmouth|Central NJ|405 Squankum Yellowbrook Rd, Farmingdale, NJ 07727|County|0|40.1742|-74.1842
72|Knob Hill Golf Club|Monmouth|Central NJ|1 Shinnecock Dr, Manalapan Township, NJ 07726|Daily-Fee|1|40.2642|-74.3542`;
const RAW_3 = `73|Old Orchard Country Club|Monmouth|Central NJ|54 Monmouth Rd, Eatontown, NJ 07724|Daily-Fee|0|40.2842|-74.0442
74|Pebble Creek Golf Club|Monmouth|Central NJ|224 County Rd 537, Colts Neck, NJ 07722|Daily-Fee|0|40.2942|-74.1442
75|Pine Brook Golf Course|Monmouth|Central NJ|1 Covered Bridge Blvd, Manalapan Township, NJ 07726|County|0|40.3142|-74.3242
76|Quail Ridge Golf World|Monmouth|Central NJ|4130 Hurley Pond Rd, Wall Township, NJ 07719|Daily-Fee|0|40.1685|-74.1142
77|Shark River Golf Course|Monmouth|Central NJ|320 Old Corlies Ave, Neptune City, NJ 07753|County|0|40.2042|-74.0442
78|Spring Meadow Golf Course|Monmouth|Central NJ|4181 Atlantic Ave, Farmingdale, NJ 07727|State|0|40.1642|-74.1342
79|Suneagles Golf Club|Monmouth|Central NJ|2000 Lowther Dr, Eatontown, NJ 07724|Daily-Fee|0|40.3042|-74.0642
80|William F. Larkin Golf Course at Colonial Terrace|Monmouth|Central NJ|1003 Wickapecko Dr, Ocean Township, NJ 07712|Municipal|0|40.2442|-74.0242
81|Fox Hollow Golf Club|Somerset|Central NJ|59 Fox Chase Run, Branchburg, NJ 08876|Daily-Fee|1|40.5942|-74.7142
82|Green Knoll Golf Course|Somerset|Central NJ|587 Garretson Rd, Bridgewater, NJ 08807|County|1|40.5842|-74.6142
83|Mattawang Golf Club|Somerset|Central NJ|295 Township Line Rd, Belle Mead, NJ 08502|Daily-Fee|1|40.4842|-74.6642
84|Neshanic Valley Golf Course (Academy/Lake/Meadow/Ridge)|Somerset|Central NJ|2301 S Branch Rd, Neshanic Station, NJ 08853|County|0|40.5142|-74.7142
85|Quail Brook Golf Course|Somerset|Central NJ|625 New Brunswick Rd, Somerset, NJ 08873|County|0|40.5185|-74.5442
86|Royce Brook Golf Club|Somerset|Central NJ|201 Hamilton Rd, Hillsborough Township, NJ 08844|Daily-Fee|1|40.4942|-74.6142
87|Spooky Brook Golf Course|Somerset|Central NJ|582 Elizabeth Ave, Somerset, NJ 08873|County|1|40.5042|-74.5342
88|Warrenbrook Golf Course|Somerset|Central NJ|500 Warrenville Rd, Warren, NJ 07059|County|0|40.6242|-74.4942
89|Ballamor Golf Club|Atlantic|Southern & Shore NJ|6071 English Creek Ave, Egg Harbor Township, NJ 08234|Daily-Fee|0|39.3742|-74.6242
90|Blue Heron Pines Golf Club|Atlantic|Southern & Shore NJ|550 Country Club Dr, Egg Harbor City, NJ 08215|Daily-Fee|0|39.4942|-74.5942
91|Brigantine Golf Links|Atlantic|Southern & Shore NJ|1075 N Shore Dr, Brigantine, NJ 08203|Municipal|0|39.4185|-74.3642
92|Buena Vista Country Club|Atlantic|Southern & Shore NJ|301 Country Club Ln, Buena, NJ 08310|Daily-Fee|0|39.5142|-74.9242
93|Frog Rock Country Club|Atlantic|Southern & Shore NJ|755 S White Horse Pike, Hammonton, NJ 08037|Daily-Fee|0|39.6242|-74.7842
94|Green Tree Golf Course|Atlantic|Southern & Shore NJ|1030 Somers Point Mays Landing Rd, Egg Harbor Township, NJ 08234|County|0|39.4042|-74.6542
95|Hamilton Trails Golf Course|Atlantic|Southern & Shore NJ|620 Harbor Ave, Mays Landing, NJ 08330|Daily-Fee|0|39.4342|-74.7142
96|Harbor Pines Golf Club|Atlantic|Southern & Shore NJ|500 St Andrews Dr, Egg Harbor Township, NJ 08234|Daily-Fee|0|39.3642|-74.6042
97|Latona Country Club|Atlantic|Southern & Shore NJ|828 Oak Rd, Buena, NJ 08310|Daily-Fee|0|39.5042|-74.9342
98|Mays XII|Atlantic|Southern & Shore NJ|1855 Cates Rd, Mays Landing, NJ 08330|Daily-Fee|0|39.4742|-74.6842
99|McCullough's Emerald Golf Links|Atlantic|Southern & Shore NJ|3016 Ocean Heights Ave, Egg Harbor Township, NJ 08234|Municipal|0|39.3685|-74.5842
100|Pinelands Golf Club|Atlantic|Southern & Shore NJ|887 S Mays Landing Rd, Hammonton, NJ 08037|Daily-Fee|0|39.5842|-74.7642
101|Pomona Golf and Country Club|Atlantic|Southern & Shore NJ|400 W Moss Mill Rd, Egg Harbor City, NJ 08215|Daily-Fee|0|39.4842|-74.5642
102|Seaview Golf Resort (Bay & Pines)|Atlantic|Southern & Shore NJ|401 S New York Rd, Galloway, NJ 08205|Daily-Fee|0|39.4442|-74.4742
103|Twisted Dune Golf Club|Atlantic|Southern & Shore NJ|2101 Ocean Heights Ave, Egg Harbor Township, NJ 08234|Daily-Fee|0|39.3785|-74.5742
104|Vineyard National at Renault|Atlantic|Southern & Shore NJ|72 N Bremen Ave, Egg Harbor City, NJ 08215|Daily-Fee|0|39.5342|-74.6042
105|Deerwood Country Club|Burlington|Southern & Shore NJ|845 Woodlane Rd, Westampton, NJ 08060|Daily-Fee|0|40.0142|-74.8242
106|Golden Pheasant Golf Club|Burlington|Southern & Shore NJ|141 Country Club Dr, Lumberton, NJ 08048|Daily-Fee|0|39.9442|-74.8042
107|Hanover Golf Club|Burlington|Southern & Shore NJ|133 Larrison Rd, Wrightstown, NJ 08562|Daily-Fee|0|40.0442|-74.5942
108|Indian Spring Country Club|Burlington|Southern & Shore NJ|115 S Elmwood Rd, Marlton, NJ 08053|Municipal|0|39.8842|-74.9142`;

const RAW_4 = `109|Ramblewood Country Club (Blue/Red/White)|Burlington|Southern & Shore NJ|200 Country Club Pkwy, Mt Laurel Township, NJ 08054|Daily-Fee|0|39.9242|-74.9542
110|Rancocas Golf Club|Burlington|Southern & Shore NJ|12 Club Ridge Ln, Willingboro, NJ 08046|Daily-Fee|0|40.0185|-74.8842
111|Springfield Golf Center|Burlington|Southern & Shore NJ|855 Jacksonville-Mount Holly Rd, Mt Holly, NJ 08060|Daily-Fee|0|40.0242|-74.7642
112|The Links Golf Club|Burlington|Southern & Shore NJ|100 Majic Way, Marlton, NJ 08053|Daily-Fee|0|39.8742|-74.9242
113|Kresson Golf Course|Camden|Southern & Shore NJ|298 Kresson-Gibbsboro Rd, Voorhees Township, NJ 08043|Daily-Fee|0|39.8542|-74.9542
114|Pennsauken Country Club|Camden|Southern & Shore NJ|3800 Haddonfield Rd, Pennsauken Township, NJ 08109|Municipal|0|39.9442|-75.0442
115|Valleybrook Country Club|Camden|Southern & Shore NJ|200 Golfview Dr, Blackwood, NJ 08012|Municipal|0|39.8042|-75.0442
116|Avalon Golf Club|Cape May|Southern & Shore NJ|1510 Rte 9 N, Cape May Court House, NJ 08210|Daily-Fee|0|39.1142|-74.7942
117|Big Little 9|Cape May|Southern & Shore NJ|700 Rte 9 N, Cape May Court House, NJ 08210|Daily-Fee|0|39.0942|-74.8042
118|Cape May National Golf Club|Cape May|Southern & Shore NJ|834 Florence Ave, Cape May, NJ 08204|Daily-Fee|0|38.9642|-74.9142
119|Cape May Par 3 and Driving Range|Cape May|Southern & Shore NJ|2386 Rte 9 S, Rio Grande, NJ 08242|Daily-Fee|0|39.0142|-74.8742
120|Heritage Links Golf Club|Cape May|Southern & Shore NJ|1375 Rte 9, Ocean View, NJ 08230|Daily-Fee|0|39.1742|-74.7442
121|Ocean City Municipal Golf Course|Cape May|Southern & Shore NJ|2600 Bay Ave, Ocean City, NJ 08226|Municipal|0|39.2642|-74.6042
122|Pines at Clermont Golf Club|Cape May|Southern & Shore NJ|358 Kings Hwy, Cape May Court House, NJ 08210|Daily-Fee|0|39.1542|-74.7642
123|Shore Gate Golf Club|Cape May|Southern & Shore NJ|35 School House Ln, Ocean View, NJ 08230|Daily-Fee|0|39.1842|-74.7442
124|Eastlyn Golf Course|Cumberland|Southern & Shore NJ|4049 Italia Ave, Vineland, NJ 08361|Daily-Fee|0|39.4642|-74.9642
125|Wheat Road Golf|Cumberland|Southern & Shore NJ|1053 E Wheat Rd, Vineland, NJ 08360|Daily-Fee|0|39.5042|-74.9942
126|Pitman Golf Course|Gloucester|Southern & Shore NJ|501 Pitman Rd, Sewell, NJ 08080|County|0|39.7442|-75.1142
127|RiverWinds Golf and Tennis Club|Gloucester|Southern & Shore NJ|270 Eagle Point Rd, West Deptford, NJ 08086|Municipal|0|39.8642|-75.1842
128|Washington Township Municipal Golf Course|Gloucester|Southern & Shore NJ|205 Fries Mill Rd, Turnersville, NJ 08012|Municipal|0|39.7542|-75.0642
129|Wedgwood Country Club|Gloucester|Southern & Shore NJ|200 Hurffville Rd, Turnersville, NJ 08012|Daily-Fee|0|39.7642|-75.0842
130|Westwood Golf Club|Gloucester|Southern & Shore NJ|850 Kings Hwy, Woodbury, NJ 08096|Daily-Fee|0|39.8142|-75.1742
131|White Oaks Country Club|Gloucester|Southern & Shore NJ|2951 Dutch Mill Rd, Newfield, NJ 08344|Daily-Fee|0|39.5642|-75.0042
132|Bay-Lea Golf Course|Ocean|Southern & Shore NJ|1536 Bay Ave, Toms River, NJ 08753|Municipal|0|39.9842|-74.1642
133|Cedar Creek Golf Course|Ocean|Southern & Shore NJ|509 Tilton Blvd, Bayville, NJ 08721|County|0|39.8942|-74.1642
134|Eagle Ridge Golf Club (Links/Pines/Ridge)|Ocean|Southern & Shore NJ|2 Augusta Blvd, Lakewood, NJ 08701|Daily-Fee|0|40.0642|-74.2442
135|Lakewood Country Club|Ocean|Southern & Shore NJ|145 Country Club Dr, Lakewood, NJ 08701|Daily-Fee|0|40.0942|-74.1942
136|LBI National Golf and Resort|Ocean|Southern & Shore NJ|99 Golf View Dr, Little Egg Harbor Township, NJ 08087|Daily-Fee|0|39.6142|-74.3442
137|Ocean Acres Country Club|Ocean|Southern & Shore NJ|925 Buccaneer Ln, Manahawkin, NJ 08050|Daily-Fee|0|39.7142|-74.2642
138|Ocean County Golf Course at Atlantis|Ocean|Southern & Shore NJ|261 Country Club Blvd, Little Egg Harbor Township, NJ 08087|County|0|39.5842|-74.3542
139|Ocean County Golf Course at Forge Pond|Ocean|Southern & Shore NJ|301 Chambers Bridge Rd, Brick Township, NJ 08723|County|0|40.0642|-74.1342
140|Centerton Golf Club|Salem|Southern & Shore NJ|1016 Almond Rd, Pittsgrove, NJ 08318|Daily-Fee|0|39.5242|-75.2042
141|Running Deer Golf Club|Salem|Southern & Shore NJ|1111 Parvin Mill Rd, Pittsgrove, NJ 08318|Daily-Fee|0|39.5342|-75.1442
142|Town and Country Golf Links|Salem|Southern & Shore NJ|197 East Ave, Woodstown, NJ 08098|Daily-Fee|0|39.6542|-75.3142`;

const DEFAULT_COURSES = (RAW_1 + "\n" + RAW_2 + "\n" + RAW_3 + "\n" + RAW_4).trim().split("\n").map(line => {
  const p = line.split("|");
  return {
    id: Number(p.at(0)), name: p.at(1), county: p.at(2), region: p.at(3),
    address: p.at(4), type: p.at(5), played: p.at(6) === "1",
    lat: Number(p.at(7)), lng: Number(p.at(8)), rounds: new Array()
  };
});
