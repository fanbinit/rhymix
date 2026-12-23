(function($) {
	$(function() {

		// Prevent click on disabled buttons
		$(document).on('click', '.x_btn-disabled', function(e) {
			e.preventDefault();
		});

		// Refresh package list button
		$('.autoinstall_refresh_packages').on('click', function(e) {
			e.preventDefault();
			const btn = $(this);
			if (btn.hasClass('x_btn-disabled')) {
				return;
			}
			btn.data('originalText', btn.text());
			btn.text(btn.data('refreshing'));
			btn.addClass('x_btn-disabled');
			Rhymix.ajax('autoinstall.procAutoinstallAdminUpdatePackageList').then(function(res) {
				NativeAlert(res.message);
				location.reload();
			}).catch(function(err) {
				NativeAlert(err.message);
				btn.text(btn.data('originalText'));
				btn.removeClass('x_btn-disabled');
			});
		});

		// Install & update buttons
		const installButtons = $('.autoinstall_install_btn, .autoinstall_update_btn');
		const ignorePhp = $('.autoinstall_package_detail input[name="ignore_php_version"]');
		ignorePhp.on('change', function() {
			installButtons.prop('disabled', !this.checked);
		});

		installButtons.on('click', async function(e) {
			e.preventDefault();
			const btn = $(this);
			if (this.disabled || (ignorePhp.length && !ignorePhp.is(':checked'))) {
				return;
			}

			const params = {
				package_srl: parseInt(btn.data('packageSrl'), 10),
				mode: btn.hasClass('autoinstall_install_btn') ? 'install' : 'update',
				ignore_php_version: ignorePhp.is(':checked') ? 'Y' : 'N'
			};
			const originalText = btn.text();
			btn.prop('disabled', true);
			ignorePhp.prop('disabled', true);

			try {
				btn.text(btn.data('downloading'));
				const download = await Rhymix.ajax('autoinstall.procAutoinstallAdminDownloadPackage', { ...params });
				if (download.message !== 'success') {
					throw new Error(download.message);
				}

				btn.text(btn.data('installing'));
				const install = await Rhymix.ajax('autoinstall.procAutoinstallAdminInstallPackage', { ...params });
				if (install.message !== 'success') {
					throw new Error(install.message);
				}

				btn.text(btn.data('cleanup'));
				await Rhymix.ajax('autoinstall.procAutoinstallAdminPostInstallPackage', { ...params });
				NativeAlert(btn.data('complete'));
				location.reload();
			} catch (err) {
				NativeAlert(err.message);
				btn.prop('disabled', false).text(originalText);
				ignorePhp.prop('disabled', false);
			}
		});

		// Ignore update button
		$('.autoinstall_ignore_btn').on('click', function(e) {
			e.preventDefault();
			Rhymix.ajax('autoinstall.procAutoinstallAdminIgnorePackage', {
				'package_srl': parseInt($(this).data('packageSrl'), 10)
			}).then(function(data) {
				NativeAlert(data.message);
				location.reload();
			});
		});

		// Uninstall button
		$('.autoinstall_uninstall_btn').on('click', function(e) {
			e.preventDefault();
			const btn = $(this);
			if (!confirm(btn.data('confirm'))) {
				return;
			}
			Rhymix.ajax('autoinstall.procAutoinstallAdminUninstallPackage', {
				'package_srl': parseInt(btn.data('packageSrl'), 10)
			}).then(function(data) {
				NativeAlert(data.message);
				location.reload();
			}).catch(function(err) {
				NativeAlert(err.message);
			});
		});
	});
})(jQuery);
