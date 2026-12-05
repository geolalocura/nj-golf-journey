const RAW_NJ_COURSES = `
1|Darlington Golf Course|Bergen|Northern NJ|277 Campgaw Rd, Mahwah, NJ 07430|County|0|41.0762|-74.1871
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
36|SkyView Golf Club|Sussex|Northern NJ|226 Lafayette Rd, Sparta, NJ 07871|Daily-Fee|0|41.0642|-74.6485
37|Wild Turkey Golf Club|Sussex|Northern NJ|1 Wild Turkey Way, Hamburg, NJ 07419|Daily-Fee|1|41.1721|-74.5462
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
68|Cruz Golf Country Club|Monmouth|Northern NJ|55 Birdsall Rd, Farmingdale, NJ 07727|Daily-Fee|0|40.2042|-74.1742
69|Gambler Ridge Golf Club|Monmouth|Central NJ|121 Burlington Path Rd, Cream Ridge, NJ 08514|Daily-Fee|0|40.1485|-74.4942
70|Hominy Hill Golf Course|Monmouth|Central NJ|92 Mercer Rd, Colts Neck, NJ 07722|County|0|40.2585|-74.1742
71|Howell Park Golf Course|Monmouth|Central NJ|405 Squankum Yellowbrook Rd, Farmingdale, NJ 07727|County|0|40.1742|-74.1842
72|Knob Hill Golf Club|Monmouth|Central NJ|1 Shinnecock Dr, Manalapan Township, NJ 07726|Daily-Fee|1|40.2642|-74.3542
73|Old Orchard Country Club|Monmouth|Central NJ|54 Monmouth Rd, Eatontown, NJ 07724|Daily-Fee|0|40.2842|-74.0442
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
