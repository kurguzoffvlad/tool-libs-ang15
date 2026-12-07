const { withModuleFederationPlugin, share } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
	name: 'mfe1',
	filename: 'remoteEntry.js',

	exposes: {
		'./Component': './projects/mfe1/src/app/app.component.ts',
		'./ConfigModule': './projects/mfe1/src/app/config/config.module.ts',
		'./AppModule': './projects/mfe1/src/app/app.module.ts',
	},

	// Явно указываем, что шарим (так же, как в shell)
	shared: share({
		"@angular/core": {singleton: true, strictVersion: true, requiredVersion: 'auto'},
		"@angular/common": {singleton: true, strictVersion: true, requiredVersion: 'auto'},
		"@angular/common/http": {singleton: true, strictVersion: true, requiredVersion: 'auto'},
		"@angular/router": {singleton: true, strictVersion: true, requiredVersion: 'auto'},
	}),
});
